# MedScan AI — Backend FastAPI (Clean Architecture)

Backend Python berbasis **FastAPI** dengan pola **Clean Architecture**, penyimpanan **SQLite3**, dan adapter siap pakai untuk model **Computer Vision & Image Embedding**.

## Arsitektur Lapisan (`app/`)

```text
app/
├── core/             # Konfigurasi environment (pydantic-settings) & exception handler
├── domain/           # Entitas murni & interface repository/vision engine (tanpa dependensi framework)
├── application/      # Use case bisnis & skema DTO (Pydantic)
├── infrastructure/   # Implementasi SQLite3 & adapter model Computer Vision (ONNX/PyTorch/BiomedCLIP)
├── presentation/     # Router FastAPI v1, dependency injection & endpoint multipart upload
└── main.py           # Entrypoint FastAPI, lifespan warmup, CORS & penyaji SPA produksi
```

## Menjalankan Backend

```bash
cd backend
source .venv/bin/activate
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

- Dokumentasi Swagger interaktif: `http://127.0.0.1:8000/docs`
- Healthcheck API & model CV: `http://127.0.0.1:8000/api/health`

## Menjalankan Pengujian

```bash
cd backend
.venv/bin/pytest -v
```

## Integrasi Model Embedding Computer Vision

Model dimuat satu kali saat aplikasi menyala melalui `lifespan` di `app/main.py` (`engine.warmup()`). Untuk mengintegrasikan model produksi seperti **BiomedCLIP**, **MedSAM**, **DenseNet/ResNet**, atau **ONNX Runtime**:

1. Buka `app/infrastructure/ml/vision_adapter.py`.
2. Muat sesi ONNX (`onnxruntime.InferenceSession`) atau bobot PyTorch di dalam method `warmup()`.
3. Implementasikan praproses citra (`pydicom` / `Pillow` / `numpy`) dan eksekusi inferensi di `infer_image()` serta ekstraksi vektor di `extract_embedding()`.
4. Endpoint `/api/vision/infer` dan `/api/vision/embed` didefinisikan sebagai fungsi sinkron (`def`) agar dieksekusi di thread pool Starlette dan tidak memblokir event loop FastAPI.
