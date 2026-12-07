# MedScan AI — Portal Radiologi Klinis

Platform radiologi klinis terpadu dengan frontend **React 19 (Vite + Tailwind CSS v4)** dan backend **FastAPI Clean Architecture + SQLite3** yang dirancang untuk integrasi model **Computer Vision & Image Embedding**.

## Struktur Proyek

```text
MedicalScan-AI/
├── backend/                # FastAPI Clean Architecture + SQLite3 + CV Adapter
│   ├── app/
│   │   ├── core/           # Pengaturan environment & unified error handling
│   │   ├── domain/         # Entitas & kontrak abstrak repository/vision engine
│   │   ├── application/    # Use case & DTO Pydantic
│   │   ├── infrastructure/ # Implementasi SQLite3 & adapter model CV
│   │   ├── presentation/   # Router API v1, DI & endpoint multipart CV
│   │   └── main.py         # Entrypoint FastAPI, lifespan warmup & penyaji SPA
│   ├── database/           # medai.db & schema.sql
│   ├── tests/              # Suite pytest API & CV
│   └── pyproject.toml
├── frontend/               # React 19 + Vite 8 + Tailwind CSS v4
│   ├── public/brand.png
│   ├── src/
│   └── vite.config.js      # Dev proxy /api -> FastAPI (127.0.0.1:8000)
└── Makefile                # Otomatisasi dev async, build, prod & test
```

## Otomatisasi dengan Makefile

Jalankan dari root proyek (`/MedicalScan-AI`):

```bash
# Menjalankan FastAPI backend & React Vite frontend sekaligus secara asynchronous
make dev

# Kustomisasi port jika perlu
make dev BACKEND_PORT=8001 FRONTEND_PORT=5174

# Build React lalu jalankan fullstack terpadu melalui FastAPI
make prod

# Menjalankan pytest backend & ESLint frontend
make test

# Melihat seluruh target Makefile yang tersedia
make help
```

## Cara Menjalankan Manual

### 1. Mode Pengembangan (Hot Reload)

```bash
# Terminal 1: Backend FastAPI
cd backend
source .venv/bin/activate
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000

# Terminal 2: Frontend React
cd frontend
npm install
npm run dev
```

Frontend di `http://localhost:5173` otomatis meneruskan permintaan `/api/*` ke FastAPI di `http://127.0.0.1:8000`.

### 2. Mode Produksi (Terpadu di FastAPI Port 8000)

```bash
cd frontend && npm run build
cd ../backend && .venv/bin/uvicorn app.main:app --host 0.0.0.0 --port 8000
```
