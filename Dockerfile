# Stage 1: Build React Frontend
FROM node:18-slim AS frontend-builder
WORKDIR /app/frontend
COPY frontend/package*.json ./
RUN npm install
COPY frontend/ ./
RUN npm run build

# Stage 2: Build FastAPI Backend & Package App
FROM python:3.10-slim
WORKDIR /app

# Install system dependencies (ffmpeg is required by pydub, git is required for model dependencies)
RUN apt-get update && apt-get install -y \
    ffmpeg \
    git \
    build-essential \
    && rm -rf /var/lib/apt/lists/*

# Setup writeable cache directories for HuggingFace Spaces (which runs as user 1000)
ENV HF_HOME=/tmp/huggingface
ENV XDG_CACHE_HOME=/tmp/cache
ENV NUMBA_CACHE_DIR=/tmp/numba_cache

# Copy python backend requirements and install
COPY backend/requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt

# Copy backend files
COPY backend/ ./backend

# Copy built frontend assets
COPY --from=frontend-builder /app/frontend/dist ./frontend/dist

# Ensure permissions are set for non-root user (Hugging Face Spaces user 1000)
RUN mkdir -p /tmp/huggingface /tmp/cache /tmp/numba_cache && \
    chmod -R 777 /tmp/huggingface /tmp/cache /tmp/numba_cache /app

EXPOSE 7860

# Run FastAPI app
CMD ["uvicorn", "backend.main:app", "--host", "0.0.0.0", "--port", "7860"]
