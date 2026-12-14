"""
Face detection + recognition on CPU with ONNX Runtime, using InsightFace's
model packs (buffalo_l by default: SCRFD-10G detector + ArcFace R50 trained on
WebFace600K).

This runs the ONNX models directly instead of importing the `insightface`
package: that package is source-only on PyPI and needs a C/C++ compiler to
install (for a 3D-mesh extension this service never uses), which blocks native
Windows setups. The pre/post-processing below follows insightface 0.7.3's
`model_zoo/scrfd.py`, `model_zoo/arcface.py` and `utils/face_align.py`, so the
embeddings match what FaceAnalysis produced.
"""

import glob
import os
import threading
import urllib.request
import zipfile

import cv2
import numpy as np
import onnxruntime

from app.face_quality import assess_quality

# buffalo_l: full-size detector + recognition model pair. Meaningfully more
# robust than buffalo_s on blur, side angles, and partial occlusion, at the
# cost of a few hundred ms/face on CPU instead of tens of ms.
MODEL_PACK = os.environ.get("FACE_MODEL_PACK", "buffalo_l")
DET_SIZE = int(os.environ.get("FACE_DET_SIZE", "640"))
DET_THRESHOLD = 0.5
NMS_THRESHOLD = 0.4
# Same cache location insightface used, so existing downloads/volumes are reused.
MODEL_HOME = os.environ.get("INSIGHTFACE_HOME", os.path.join(os.path.expanduser("~"), ".insightface"))
MODEL_URL = "https://github.com/deepinsight/insightface/releases/download/v0.7/{pack}.zip"

# ArcFace reference landmark positions in a 112x112 aligned crop.
ARCFACE_DST = np.array(
    [[38.2946, 51.6963], [73.5318, 51.5014], [56.0252, 71.7366], [41.5493, 92.3655], [70.7299, 92.2041]],
    dtype=np.float32,
)


def _ensure_model_pack(pack: str) -> str:
    pack_dir = os.path.join(MODEL_HOME, "models", pack)
    if not glob.glob(os.path.join(pack_dir, "**", "*.onnx"), recursive=True):
        os.makedirs(pack_dir, exist_ok=True)
        zip_path = pack_dir + ".zip"
        url = MODEL_URL.format(pack=pack)
        print(f"Downloading face model pack {pack} from {url} ...", flush=True)
        urllib.request.urlretrieve(url, zip_path)
        with zipfile.ZipFile(zip_path) as zf:
            zf.extractall(pack_dir)
        os.remove(zip_path)
    return pack_dir


def _find_model(pack_dir: str, pattern: str) -> str:
    matches = sorted(glob.glob(os.path.join(pack_dir, "**", pattern), recursive=True))
    if not matches:
        raise RuntimeError(f"No model matching {pattern} in {pack_dir}")
    return matches[0]


def _session(path: str) -> onnxruntime.InferenceSession:
    return onnxruntime.InferenceSession(path, providers=["CPUExecutionProvider"])


def _nms(dets: np.ndarray, threshold: float) -> list[int]:
    x1, y1, x2, y2, scores = dets[:, 0], dets[:, 1], dets[:, 2], dets[:, 3], dets[:, 4]
    areas = (x2 - x1 + 1) * (y2 - y1 + 1)
    order = scores.argsort()[::-1]
    keep = []
    while order.size > 0:
        i = order[0]
        keep.append(int(i))
        xx1 = np.maximum(x1[i], x1[order[1:]])
        yy1 = np.maximum(y1[i], y1[order[1:]])
        xx2 = np.minimum(x2[i], x2[order[1:]])
        yy2 = np.minimum(y2[i], y2[order[1:]])
        w = np.maximum(0.0, xx2 - xx1 + 1)
        h = np.maximum(0.0, yy2 - yy1 + 1)
        inter = w * h
        overlap = inter / (areas[i] + areas[order[1:]] - inter)
        order = order[np.where(overlap <= threshold)[0] + 1]
    return keep


class _Scrfd:
    """SCRFD face detector: boxes, scores and 5-point landmarks."""

    def __init__(self, path: str):
        self.session = _session(path)
        self.input_name = self.session.get_inputs()[0].name
        self.output_names = [o.name for o in self.session.get_outputs()]
        n = len(self.output_names)
        if n not in (6, 9, 10, 15):
            raise RuntimeError(f"Unexpected SCRFD output count {n}")
        self.fmc = 3 if n in (6, 9) else 5
        self.strides = [8, 16, 32] if self.fmc == 3 else [8, 16, 32, 64, 128]
        self.num_anchors = 2 if self.fmc == 3 else 1
        self.use_kps = n in (9, 15)
        if not self.use_kps:
            raise RuntimeError("Detector model has no landmark outputs; alignment needs them")
        self._anchor_cache: dict[tuple[int, int, int], np.ndarray] = {}

    def _anchors(self, height: int, width: int, stride: int) -> np.ndarray:
        key = (height, width, stride)
        if key not in self._anchor_cache:
            centers = np.stack(np.mgrid[:height, :width][::-1], axis=-1).astype(np.float32)
            centers = (centers * stride).reshape((-1, 2))
            if self.num_anchors > 1:
                centers = np.stack([centers] * self.num_anchors, axis=1).reshape((-1, 2))
            self._anchor_cache[key] = centers
        return self._anchor_cache[key]

    def detect(self, img: np.ndarray, input_size: tuple[int, int]) -> tuple[np.ndarray, np.ndarray]:
        # Letterbox into the detector's input size, keeping aspect ratio.
        im_ratio = img.shape[0] / img.shape[1]
        model_ratio = input_size[1] / input_size[0]
        if im_ratio > model_ratio:
            new_height = input_size[1]
            new_width = int(new_height / im_ratio)
        else:
            new_width = input_size[0]
            new_height = int(new_width * im_ratio)
        det_scale = new_height / img.shape[0]
        det_img = np.zeros((input_size[1], input_size[0], 3), dtype=np.uint8)
        det_img[:new_height, :new_width, :] = cv2.resize(img, (new_width, new_height))

        blob = cv2.dnn.blobFromImage(det_img, 1.0 / 128.0, input_size, (127.5, 127.5, 127.5), swapRB=True)
        outs = self.session.run(self.output_names, {self.input_name: blob})
        outs = [o[0] if o.ndim == 3 else o for o in outs]  # some exports keep a batch axis

        scores_list, boxes_list, kps_list = [], [], []
        in_h, in_w = blob.shape[2], blob.shape[3]
        for idx, stride in enumerate(self.strides):
            scores = outs[idx].reshape(-1)
            box_preds = outs[idx + self.fmc] * stride
            kps_preds = outs[idx + self.fmc * 2] * stride
            centers = self._anchors(in_h // stride, in_w // stride, stride)

            pos = np.where(scores >= DET_THRESHOLD)[0]
            boxes = np.stack(
                [
                    centers[:, 0] - box_preds[:, 0],
                    centers[:, 1] - box_preds[:, 1],
                    centers[:, 0] + box_preds[:, 2],
                    centers[:, 1] + box_preds[:, 3],
                ],
                axis=-1,
            )
            kps = np.empty_like(kps_preds)
            kps[:, 0::2] = centers[:, 0:1] + kps_preds[:, 0::2]
            kps[:, 1::2] = centers[:, 1:2] + kps_preds[:, 1::2]

            scores_list.append(scores[pos])
            boxes_list.append(boxes[pos])
            kps_list.append(kps[pos].reshape((-1, 5, 2)))

        scores = np.concatenate(scores_list)
        if scores.size == 0:
            return np.zeros((0, 5), dtype=np.float32), np.zeros((0, 5, 2), dtype=np.float32)
        order = scores.argsort()[::-1]
        boxes = np.vstack(boxes_list) / det_scale
        kpss = np.vstack(kps_list) / det_scale
        dets = np.hstack((boxes, scores[:, None])).astype(np.float32, copy=False)[order]
        kpss = kpss[order]
        keep = _nms(dets, NMS_THRESHOLD)
        return dets[keep], kpss[keep]


def _umeyama(src: np.ndarray, dst: np.ndarray) -> np.ndarray:
    """Least-squares similarity transform src->dst (as skimage's SimilarityTransform.estimate)."""
    num, dim = src.shape
    src_mean, dst_mean = src.mean(axis=0), dst.mean(axis=0)
    src_d, dst_d = src - src_mean, dst - dst_mean
    a = dst_d.T @ src_d / num
    d = np.ones((dim,), dtype=np.float64)
    if np.linalg.det(a) < 0:
        d[dim - 1] = -1
    t = np.eye(dim + 1, dtype=np.float64)
    u, s, v = np.linalg.svd(a)
    rank = np.linalg.matrix_rank(a)
    if rank == 0:
        return np.full_like(t, np.nan)
    if rank == dim - 1:
        if np.linalg.det(u) * np.linalg.det(v) > 0:
            t[:dim, :dim] = u @ v
        else:
            saved = d[dim - 1]
            d[dim - 1] = -1
            t[:dim, :dim] = u @ np.diag(d) @ v
            d[dim - 1] = saved
    else:
        t[:dim, :dim] = u @ np.diag(d) @ v
    scale = 1.0 / src_d.var(axis=0).sum() * (s @ d)
    t[:dim, dim] = dst_mean - scale * (t[:dim, :dim] @ src_mean.T)
    t[:dim, :dim] *= scale
    return t


class _ArcFace:
    """ArcFace recognition: 112x112 aligned crop -> 512-d L2-normalized embedding."""

    def __init__(self, path: str):
        self.session = _session(path)
        self.input_name = self.session.get_inputs()[0].name
        self.output_name = self.session.get_outputs()[0].name
        # InsightFace's PyTorch-exported recognition models (w600k_*) take
        # (x - 127.5) / 127.5 input.
        self.input_mean = 127.5
        self.input_std = 127.5

    def embed(self, img: np.ndarray, kps: np.ndarray) -> np.ndarray:
        m = _umeyama(kps.astype(np.float64), ARCFACE_DST.astype(np.float64))[0:2, :]
        aligned = cv2.warpAffine(img, m, (112, 112), borderValue=0.0)
        blob = cv2.dnn.blobFromImage(
            aligned, 1.0 / self.input_std, (112, 112), (self.input_mean,) * 3, swapRB=True
        )
        embedding = self.session.run([self.output_name], {self.input_name: blob})[0].flatten()
        return embedding / np.linalg.norm(embedding)


class _Engine:
    def __init__(self, pack: str):
        pack_dir = _ensure_model_pack(pack)
        self.detector = _Scrfd(_find_model(pack_dir, "det_*.onnx"))
        self.recognizer = _ArcFace(_find_model(pack_dir, "w600k_*.onnx"))


_lock = threading.Lock()
_engine: _Engine | None = None


def get_engine() -> _Engine:
    global _engine
    if _engine is None:
        with _lock:
            if _engine is None:
                _engine = _Engine(MODEL_PACK)
    return _engine


def detect_faces(image_bytes: bytes) -> list[dict]:
    arr = np.frombuffer(image_bytes, dtype=np.uint8)
    img = cv2.imdecode(arr, cv2.IMREAD_COLOR)
    if img is None:
        raise ValueError("Could not decode image")

    height, width = img.shape[:2]
    engine = get_engine()
    dets, kpss = engine.detector.detect(img, (DET_SIZE, DET_SIZE))

    results = []
    for det, kps in zip(dets, kpss):
        x1, y1, x2, y2, score = det.tolist()
        bbox = [
            max(x1, 0) / width,
            max(y1, 0) / height,
            (min(x2, width) - max(x1, 0)) / width,
            (min(y2, height) - max(y1, 0)) / height,
        ]
        quality = assess_quality(img, bbox, kps, float(score))

        results.append(
            {
                # normalized [0,1] so the API layer doesn't need to know pixel dimensions
                "bbox": bbox,
                "embedding": engine.recognizer.embed(img, kps).tolist(),
                "detection_score": float(score),
                "quality": quality,
            }
        )
    return results
