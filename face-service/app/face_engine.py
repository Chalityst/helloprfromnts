import os
import threading

import cv2
import numpy as np
from insightface.app import FaceAnalysis

from app.face_quality import assess_quality

# buffalo_l: full-size detector + recognition model pair. Meaningfully more
# robust than buffalo_s on blur, side angles, and partial occlusion, at the
# cost of a few hundred ms/face on CPU instead of tens of ms.
MODEL_PACK = os.environ.get("FACE_MODEL_PACK", "buffalo_l")
DET_SIZE = int(os.environ.get("FACE_DET_SIZE", "640"))

_lock = threading.Lock()
_app: FaceAnalysis | None = None


def get_engine() -> FaceAnalysis:
    global _app
    if _app is None:
        with _lock:
            if _app is None:
                engine = FaceAnalysis(name=MODEL_PACK, providers=["CPUExecutionProvider"])
                engine.prepare(ctx_id=-1, det_size=(DET_SIZE, DET_SIZE))
                _app = engine
    return _app


def detect_faces(image_bytes: bytes) -> list[dict]:
    arr = np.frombuffer(image_bytes, dtype=np.uint8)
    img = cv2.imdecode(arr, cv2.IMREAD_COLOR)
    if img is None:
        raise ValueError("Could not decode image")

    height, width = img.shape[:2]
    faces = get_engine().get(img)

    results = []
    for face in faces:
        x1, y1, x2, y2 = face.bbox.tolist()
        bbox = [
            max(x1, 0) / width,
            max(y1, 0) / height,
            (x2 - x1) / width,
            (y2 - y1) / height,
        ]
        quality = assess_quality(img, bbox, face.kps, float(face.det_score))

        results.append(
            {
                # normalized [0,1] so the API layer doesn't need to know pixel dimensions
                "bbox": bbox,
                "embedding": face.normed_embedding.tolist(),
                "detection_score": float(face.det_score),
                "quality": quality,
            }
        )
    return results
