FROM python:3.11-slim

# insightface's sdist build needs a C/C++ toolchain (mesh_core_cython ext),
# and opencv needs libgl/libglib at runtime.
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    libgl1 \
    libglib2.0-0 \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY app ./app

# InsightFace model weights get cached here on first run; mount a volume in
# production so they aren't re-downloaded on every container restart.
ENV INSIGHTFACE_HOME=/root/.insightface

EXPOSE 8000
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
