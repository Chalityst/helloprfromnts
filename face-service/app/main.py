import cv2
import numpy as np
from fastapi import FastAPI, File, HTTPException, Query, UploadFile
from fastapi.responses import Response
from pydantic import BaseModel

from app.face_engine import detect_faces, get_engine
from app.glass import apply_glass_slab

app = FastAPI(title="face-service", version="0.1.0")


class FaceQuality(BaseModel):
    blur_score: float
    is_blurry: bool
    yaw_ratio: float
    is_extreme_angle: bool
    mask_suspected: bool


class DetectedFace(BaseModel):
    bbox: list[float]  # [x, y, width, height], normalized 0..1
    embedding: list[float]  # 512-d, L2-normalized
    detection_score: float
    quality: FaceQuality


class EmbedResponse(BaseModel):
    faces: list[DetectedFace]


@app.on_event("startup")
def warm_up_model() -> None:
    # Loads the ONNX models into memory once, at process start, instead of on first request.
    get_engine()


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.post("/embed", response_model=EmbedResponse)
async def embed(file: UploadFile = File(...)) -> EmbedResponse:
    image_bytes = await file.read()
    if not image_bytes:
        raise HTTPException(status_code=400, detail="Empty file")

    try:
        faces = detect_faces(image_bytes)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    return EmbedResponse(faces=faces)


@app.post("/effects/glass")
async def glass_effect(
    file: UploadFile = File(...),
    x: int = Query(..., ge=0, description="Slab left edge (px)"),
    y: int = Query(..., ge=0, description="Slab top edge (px)"),
    width: int = Query(..., gt=0, le=4096),
    height: int = Query(..., gt=0, le=4096),
    radius: float = Query(50.0, ge=0, le=1000),
) -> Response:
    """Composite a Figma-style refractive glass slab (with chromatic aberration)
    onto the uploaded image and return the result as PNG."""
    image_bytes = await file.read()
    if not image_bytes:
        raise HTTPException(status_code=400, detail="Empty file")

    arr = np.frombuffer(image_bytes, dtype=np.uint8)
    img = cv2.imdecode(arr, cv2.IMREAD_COLOR)
    if img is None:
        raise HTTPException(status_code=400, detail="Could not decode image")

    img_h, img_w = img.shape[:2]
    if x + width > img_w or y + height > img_h:
        raise HTTPException(
            status_code=422,
            detail=f"Slab ({x},{y},{width}x{height}) exceeds image bounds ({img_w}x{img_h})",
        )

    result = apply_glass_slab(img, x=x, y=y, width=width, height=height, radius=radius)
    ok, png = cv2.imencode(".png", result)
    if not ok:
        raise HTTPException(status_code=500, detail="PNG encode failed")
    return Response(content=png.tobytes(), media_type="image/png")
