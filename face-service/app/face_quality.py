import cv2
import numpy as np

# Tuned empirically against sharp phone/DSLR crops vs visibly out-of-focus ones.
# Only ever applied to the face crop itself, never the full frame, so background
# bokeh/depth-of-field blur never affects this.
BLUR_VARIANCE_THRESHOLD = 60.0

# abs(yaw_ratio) beyond this means the nose has drifted far enough from the eye
# midline that the recognition embedding starts losing reliability.
EXTREME_YAW_RATIO = 0.55


def crop_face(img: np.ndarray, bbox: list[float]) -> np.ndarray | None:
    height, width = img.shape[:2]
    x1, y1, x2, y2 = bbox
    x1 = max(int(x1 * width), 0)
    y1 = max(int(y1 * height), 0)
    x2 = min(int(x2 * width) + x1, width)
    y2 = min(int(y2 * height) + y1, height)
    if x2 <= x1 or y2 <= y1:
        return None
    return img[y1:y2, x1:x2]


def blur_variance(face_crop: np.ndarray) -> float:
    """Variance of the Laplacian, computed on the face crop only. Lower = blurrier."""
    gray = cv2.cvtColor(face_crop, cv2.COLOR_BGR2GRAY)
    return float(cv2.Laplacian(gray, cv2.CV_64F).var())


def estimate_yaw_ratio(kps: np.ndarray) -> float:
    """
    Rough horizontal pose estimate from the 5-point landmarks
    (left eye, right eye, nose, mouth-left, mouth-right).
    ~0 = frontal, approaching +/-1 = extreme profile.
    """
    left_eye, right_eye, nose = kps[0], kps[1], kps[2]
    eye_center_x = (left_eye[0] + right_eye[0]) / 2
    eye_dist = abs(right_eye[0] - left_eye[0])
    if eye_dist < 1e-3:
        return 1.0  # eyes on top of each other in x -> already near-profile
    return float((nose[0] - eye_center_x) / (eye_dist / 2))


def mouth_region_edge_density(face_crop: np.ndarray, kps: np.ndarray, bbox_origin: tuple[float, float]) -> float:
    """
    Heuristic only, not a trained classifier: a mask covering the nose/mouth
    tends to be a smooth, low-texture surface compared to skin+facial hair+lips,
    so edge density in that region drops noticeably.
    """
    nose, mouth_left, mouth_right = kps[2], kps[3], kps[4]
    ox, oy = bbox_origin
    cx1 = int(min(mouth_left[0], mouth_right[0], nose[0]) - ox)
    cx2 = int(max(mouth_left[0], mouth_right[0], nose[0]) - ox)
    cy1 = int(nose[1] - oy)
    cy2 = int(max(mouth_left[1], mouth_right[1]) - oy)

    h, w = face_crop.shape[:2]
    cx1, cx2 = max(cx1, 0), min(cx2, w)
    cy1, cy2 = max(cy1, 0), min(cy2, h)
    if cx2 <= cx1 or cy2 <= cy1:
        return 1.0  # can't isolate the region, don't flag anything

    region = face_crop[cy1:cy2, cx1:cx2]
    gray = cv2.cvtColor(region, cv2.COLOR_BGR2GRAY)
    edges = cv2.Canny(gray, 50, 150)
    return float(np.count_nonzero(edges)) / edges.size


def assess_quality(img: np.ndarray, bbox: list[float], kps: np.ndarray, det_score: float) -> dict:
    face_crop = crop_face(img, bbox)
    if face_crop is None or face_crop.size == 0:
        return {
            "blur_score": 0.0,
            "is_blurry": True,
            "yaw_ratio": 0.0,
            "is_extreme_angle": False,
            "mask_suspected": False,
        }

    height, width = img.shape[:2]
    origin = (bbox[0] * width, bbox[1] * height)

    blur = blur_variance(face_crop)
    yaw = estimate_yaw_ratio(kps)
    edge_density = mouth_region_edge_density(face_crop, kps, origin)

    # Low edge density in the mouth region *and* a detector confidence dip is a
    # much weaker false-positive rate than either signal alone (facial hair or
    # heavy shadow can also produce low edge density, but rarely both at once).
    mask_suspected = edge_density < 0.05 and det_score < 0.75

    return {
        "blur_score": blur,
        "is_blurry": blur < BLUR_VARIANCE_THRESHOLD,
        "yaw_ratio": yaw,
        "is_extreme_angle": abs(yaw) > EXTREME_YAW_RATIO,
        "mask_suspected": mask_suspected,
    }
