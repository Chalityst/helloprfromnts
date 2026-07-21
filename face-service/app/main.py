from fastapi import FastAPI, File, HTTPException, UploadFile
from pydantic import BaseModel

from app.face_engine import detect_faces, get_engine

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
