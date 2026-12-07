# MedScan AI — Frontend React (Portal Radiologi Klinis)

Antarmuka web klinis berbasis **React 19 + Vite 8 + Tailwind CSS v4** yang terhubung ke backend **FastAPI** di `../backend`.

## Konfigurasi Lingkungan

Salin `.env.example` menjadi `.env` jika perlu menyesuaikan alamat backend FastAPI:

```bash
cp .env.example .env
```

- `VITE_API_PROXY_TARGET`: alamat server FastAPI untuk Vite dev proxy (default `http://127.0.0.1:8000`).
- `VITE_API_BASE_URL`: biarkan kosong saat memakai proxy Vite atau saat `frontend/dist` disajikan langsung oleh FastAPI (`same-origin`).

## Menjalankan Frontend

```bash
# Terminal 1: Backend FastAPI (di ../backend)
cd ../backend
source .venv/bin/activate
uvicorn app.main:app --reload --port 8000

# Terminal 2: Vite Dev Server (di folder frontend/)
cd ../frontend
npm install
npm run dev
```

Untuk build produksi (otomatis disajikan oleh FastAPI di port `8000` saat `SERVE_FRONTEND_DIST=true`):

```bash
npm run build
```
