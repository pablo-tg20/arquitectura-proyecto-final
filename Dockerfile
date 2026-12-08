# Imagen de producción de Silicio: compila la página (Vite) y la sirve junto con la API (FastAPI).

# 1) Compilar el frontend
FROM node:22-slim AS pagina
WORKDIR /app/frontend
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

# 2) Servidor Python
FROM python:3.12-slim
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1
WORKDIR /app/backend
COPY backend/requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt
COPY backend/ ./
COPY --from=pagina /app/frontend/dist /app/frontend/dist

# Render asigna el puerto en la variable PORT
CMD ["sh", "-c", "uvicorn app:app --host 0.0.0.0 --port ${PORT:-10000}"]
