import {
  ArrowLeft,
  CheckCircle2,
  Crosshair,
  Eye,
  EyeOff,
  FileCheck2,
  Layers,
  PenLine,
  Ruler,
  ShieldCheck,
  ZoomIn,
} from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { StatusBadge } from '../components/ui/StatusBadge';
import { useClinical } from '../context/ClinicalContextObject';

const WINDOW_PRESETS = {
  lung: {
    label: 'Lung Window',
    hud: 'W: 1500 · L: -600',
    filter: 'contrast(1.12) brightness(1.05)',
  },
  mediastinum: {
    label: 'Mediastinum',
    hud: 'W: 350 · L: 50',
    filter: 'contrast(1.45) brightness(0.9)',
  },
  bone: {
    label: 'Bone',
    hud: 'W: 2000 · L: 300',
    filter: 'contrast(1.75) brightness(1.12)',
  },
};

function DoctorViewerWorkspace({ study, allStudies, onChangeStudy }) {
  const { validateStudy, pushToast } = useClinical();
  const navigate = useNavigate();

  const [windowPreset, setWindowPreset] = useState('lung');
  const [isZoomed, setIsZoomed] = useState(false);
  const [showCaliper, setShowCaliper] = useState(false);
  const [showAiMask, setShowAiMask] = useState(true);
  const [editPolygonMode, setEditPolygonMode] = useState(false);
  const [roiScaleOffset, setRoiScaleOffset] = useState(0);
  const [sliceIndex, setSliceIndex] = useState(study.targetSlice || 42);
  const [impression, setImpression] = useState(study.impressionTemplate || '');
  const [showSignModal, setShowSignModal] = useState(false);
  const [isSigning, setIsSigning] = useState(false);

  const totalSlices = study.sliceCount || 120;
  const targetSlice = study.targetSlice || 42;
  const distanceFromTarget = Math.abs(sliceIndex - targetSlice);
  const maskScale = Math.max(0.58, 1 - distanceFromTarget * 0.025 + roiScaleOffset);
  const maskVisibleInSlice = distanceFromTarget <= 12;

  function handleTogglePolygonEdit() {
    const nextMode = !editPolygonMode;
    setEditPolygonMode(nextMode);
    if (nextMode && !showAiMask) {
      setShowAiMask(true);
    }
    pushToast({
      title: nextMode ? 'Mode Koreksi Kontur Aktif' : 'Koreksi Kontur Disimpan',
      message: nextMode
        ? 'Klik titik simpul pada masker lesi untuk menyesuaikan batas ROI.'
        : 'Pembaruan batas kontur ROI siap disertakan ke antrean active learning.',
      tone: 'info',
    });
  }

  function handleAdjustVertex(delta) {
    setRoiScaleOffset((prev) => Math.max(-0.18, Math.min(0.24, prev + delta)));
  }

  async function handleConfirmSignature() {
    setIsSigning(true);
    await validateStudy(study.id, impression);
    setIsSigning(false);
    setShowSignModal(false);
    navigate('/dashboard');
  }

  const activeWindow = WINDOW_PRESETS[windowPreset];
  const formattedConfidence = Number(study.confidencePct || 0)
    .toFixed(1)
    .replace('.', ',');

  return (
    <div className="mx-auto max-w-[1600px] space-y-4">
      {/* Banner Informasi Pasien & Pemilihan Seri */}
      <section className="flex flex-col justify-between gap-3 rounded-2xl border border-line bg-surface p-4 shadow-xs lg:flex-row lg:items-center lg:px-5">
        <div className="flex flex-wrap items-center gap-3">
          <span className="rounded-lg border border-clinical-border bg-clinical-soft px-3 py-1 text-xs font-bold text-clinical-ink">
            {study.modality}
          </span>
          <div>
            <h1 className="text-sm font-extrabold text-ink sm:text-base">
              {study.patientName} ({study.patientAge} th){' '}
              <span className="tabular-nums font-mono text-xs font-medium text-ink-muted">
                · {study.mrn}
              </span>
            </h1>
            <p className="tabular-nums text-xs text-ink-muted">
              No. Aksesi: <span className="font-mono font-semibold text-ink-secondary">{study.id}</span> ·
              Perangkat: {study.scanner} · Irisan {sliceIndex}/{totalSlices}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <label className="sr-only" htmlFor="studySelector">
            Pilih studi radiologi
          </label>
          <select
            id="studySelector"
            value={study.id}
            onChange={(event) => onChangeStudy(event.target.value)}
            className="h-9 rounded-xl border border-line-strong bg-subtle/60 px-3 text-xs font-semibold text-ink focus:border-clinical focus:bg-surface focus:outline-none"
          >
            {allStudies.map((item) => (
              <option key={item.id} value={item.id}>
                {item.id} · {item.patientName} ({item.modality})
              </option>
            ))}
          </select>

          <StatusBadge stateCode={study.stateCode} />
        </div>
      </section>

      {/* Grid Utama: Kanvas DICOM (8 kolom) + Panel Ekspertise (4 kolom) */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Kiri: DICOM AI Interactive Viewer */}
        <section className="lg:col-span-8">
          <div className="flex min-h-[520px] flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-xs">
            {/* Toolbar Atas Viewer (Putih bersih, kontrol hijau/netral) */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-surface px-4 py-2.5">
              <div className="flex flex-wrap items-center gap-1.5">
                {Object.entries(WINDOW_PRESETS).map(([key, preset]) => {
                  const active = windowPreset === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setWindowPreset(key)}
                      className={`cursor-pointer rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                        active
                          ? 'border-clinical-border bg-clinical-soft text-clinical-ink'
                          : 'border-line bg-subtle/50 text-ink-secondary hover:bg-subtle hover:text-ink'
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setIsZoomed((prev) => !prev)}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                    isZoomed
                      ? 'border-clinical-border bg-clinical-soft text-clinical-ink'
                      : 'border-line bg-surface text-ink-secondary hover:bg-subtle hover:text-ink'
                  }`}
                >
                  <ZoomIn className="h-3.5 w-3.5" />
                  <span>Zoom {isZoomed ? '1,35x' : '1,0x'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowCaliper((prev) => !prev)}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                    showCaliper
                      ? 'border-clinical-border bg-clinical-soft text-clinical-ink'
                      : 'border-line bg-surface text-ink-secondary hover:bg-subtle hover:text-ink'
                  }`}
                >
                  <Ruler className="h-3.5 w-3.5" />
                  <span>Kaliber Ukur</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowAiMask((prev) => !prev)}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                    showAiMask
                      ? 'border-clinical-border bg-clinical-soft text-clinical-ink'
                      : 'border-line bg-surface text-ink-secondary hover:bg-subtle hover:text-ink'
                  }`}
                >
                  {showAiMask ? (
                    <Eye className="h-3.5 w-3.5 text-clinical" />
                  ) : (
                    <EyeOff className="h-3.5 w-3.5 text-ink-muted" />
                  )}
                  <span>Masker AI: {showAiMask ? 'Aktif' : 'Nonaktif'}</span>
                </button>
              </div>
            </div>

            {/* Kanvas Citra Radiografi Terkalibrasi */}
            <div className="relative flex min-h-[410px] flex-1 items-center justify-center overflow-hidden bg-[#0a110e] p-6 select-none">
              {/* HUD Pojok Kiri Atas */}
              <div className="pointer-events-none absolute top-3.5 left-4 space-y-0.5 font-mono text-[11px] text-[#9eb8aa]">
                <div>{study.patientName}</div>
                <div>
                  {study.mrn} · {study.modality}
                </div>
                <div>{activeWindow.hud}</div>
              </div>

              {/* HUD Pojok Kanan Atas */}
              <div className="pointer-events-none absolute top-3.5 right-4 text-right font-mono text-[11px] text-[#9eb8aa]">
                <div>{study.scanner}</div>
                <div>
                  Slice {sliceIndex}/{totalSlices}
                </div>
                <div>Zoom: {isZoomed ? '135%' : '100%'}</div>
              </div>

              {/* Citra Simulasi Aksial Paru + Overlay Segmentasi */}
              <div
                style={{
                  transform: `scale(${isZoomed ? 1.35 : 1})`,
                  filter: activeWindow.filter,
                }}
                className="relative flex h-72 w-72 items-center justify-center rounded-full border border-dashed border-white/15 bg-[radial-gradient(circle,rgba(14,159,87,0.06)_0%,rgba(10,17,14,0.92)_75%)] transition-transform duration-200 sm:h-80 sm:w-80"
              >
                <svg
                  viewBox="0 0 200 200"
                  className="h-64 w-64 opacity-80"
                  aria-label="Citra aksial DICOM simulasi"
                >
                  {/* Lapang Paru Kanan & Kiri */}
                  <path
                    d="M 60,40 C 30,70 30,130 65,160 C 85,165 95,140 90,100 C 85,60 80,40 60,40 Z"
                    fill="#182520"
                    stroke="#476356"
                    strokeWidth="2"
                  />
                  <path
                    d="M 140,40 C 170,70 170,130 135,160 C 115,165 105,140 110,100 C 115,60 120,40 140,40 Z"
                    fill="#182520"
                    stroke="#476356"
                    strokeWidth="2"
                  />
                  {/* Pembuluh Bronkovaskuler Halus */}
                  <path
                    d="M 72,72 Q 62,92 52,112 M 74,95 Q 64,116 58,136 M 128,72 Q 138,92 148,112 M 126,95 Q 136,116 142,136"
                    fill="none"
                    stroke="#334c41"
                    strokeWidth="1.2"
                  />
                  {/* Vertebra & Sternum */}
                  <circle cx="100" cy="175" r="14" fill="#2c3e36" stroke="#536e61" strokeWidth="1.2" />
                  <ellipse cx="100" cy="25" rx="16" ry="6" fill="#2c3e36" stroke="#536e61" strokeWidth="1.2" />
                </svg>

                {/* Masker Segmentasi Lesi AI (Touch Tone Merah Klinis) */}
                {showAiMask && (
                  <div
                    style={{
                      transform: `scale(${maskScale})`,
                      opacity: maskVisibleInSlice ? 1 : 0.18,
                    }}
                    className="absolute top-[74px] right-[74px] flex h-12 w-14 items-center justify-center rounded-[42%_58%_65%_35%/44%_50%_60%_56%] border-2 border-critical bg-critical/30 shadow-[0_0_16px_rgba(220,38,38,0.5)] transition-all duration-150"
                  >
                    <span className="absolute -top-6 left-1/2 -translate-x-1/2 rounded bg-critical px-1.5 py-0.5 font-mono text-[10px] font-bold whitespace-nowrap text-white">
                      Lesi {study.lesionDiameter !== '-' ? '8,4 mm' : 'ROI'} ({formattedConfidence}%)
                    </span>
                    <Crosshair className="h-4 w-4 text-white" />

                    {/* Titik simpul interaktif saat mode koreksi poligon aktif */}
                    {editPolygonMode && (
                      <>
                        <button
                          type="button"
                          onClick={() => handleAdjustVertex(0.06)}
                          title="Perluas kontur ROI"
                          className="absolute -top-1.5 -right-1.5 h-3 w-3 cursor-pointer rounded-full border border-white bg-clinical shadow-xs"
                        />
                        <button
                          type="button"
                          onClick={() => handleAdjustVertex(-0.06)}
                          title="Perkecil kontur ROI"
                          className="absolute -bottom-1.5 -left-1.5 h-3 w-3 cursor-pointer rounded-full border border-white bg-clinical shadow-xs"
                        />
                      </>
                    )}
                  </div>
                )}

                {/* Garis Kaliber Pengukuran (Hijau Medis Kontras Tinggi) */}
                {showCaliper && (
                  <div className="pointer-events-none absolute top-[96px] right-[62px] flex items-center gap-1">
                    <span className="h-2.5 w-0.5 bg-clinical" />
                    <span className="h-0.5 w-16 bg-clinical" />
                    <span className="h-2.5 w-0.5 bg-clinical" />
                    <span className="ml-1 rounded bg-clinical px-1.5 py-0.5 font-mono text-[10px] font-bold text-white">
                      8,4 mm
                    </span>
                  </div>
                )}
              </div>

              {editPolygonMode && (
                <div className="absolute bottom-3 left-4 rounded-lg border border-clinical-border bg-surface/95 px-3 py-1.5 text-[11px] font-semibold text-clinical-ink shadow-xs">
                  Mode Koreksi ROI aktif: klik titik hijau pada kontur untuk mengatur batas segmentasi.
                </div>
              )}
            </div>

            {/* Navigasi Irisan (Slice Slider) */}
            <div className="flex flex-wrap items-center gap-3 border-t border-line bg-surface px-4 py-3 text-xs text-ink-secondary">
              <div className="flex items-center gap-2 font-mono font-semibold text-ink">
                <Layers className="h-4 w-4 text-clinical" />
                <span className="tabular-nums min-w-[106px]">
                  Irisan: {sliceIndex} / {totalSlices}
                </span>
              </div>
              <input
                type="range"
                min={1}
                max={totalSlices}
                value={sliceIndex}
                onChange={(event) => setSliceIndex(Number(event.target.value))}
                aria-label="Navigasi irisan citra DICOM"
                className="dicom-slider flex-1"
              />
              <span className="tabular-nums rounded-md border border-line bg-subtle px-2 py-0.5 font-mono text-[11px] font-semibold text-ink-secondary">
                Ketebalan: {study.thickness}
              </span>
            </div>
          </div>
        </section>

        {/* Kanan: Lembar Ekspertise & Pengesahan DPJP */}
        <aside id="validation" className="lg:col-span-4">
          <div className="flex h-full flex-col rounded-2xl border border-line bg-surface p-5 shadow-xs">
            <div className="mb-3 flex items-center justify-between gap-2">
              <h2 className="text-sm font-bold text-ink">
                Ringkasan Segmentasi AI
              </h2>
              {study.priority === 'high' && study.stateCode === 'review' ? (
                <span className="rounded-full border border-critical-border bg-critical-soft px-2.5 py-0.5 text-[11px] font-bold text-critical-ink">
                  Prioritas Tinggi
                </span>
              ) : (
                <span className="rounded-full border border-clinical-border bg-clinical-soft px-2.5 py-0.5 text-[11px] font-bold text-clinical-ink">
                  Analisis AI
                </span>
              )}
            </div>

            <div className="mb-4 space-y-2 rounded-xl border border-line bg-subtle/60 p-3.5 text-xs">
              <div className="flex items-start justify-between gap-3">
                <span className="text-ink-muted">Klasifikasi</span>
                <span
                  className={`text-right font-bold ${
                    study.priority === 'high' ? 'text-critical-ink' : 'text-ink'
                  }`}
                >
                  {study.classification}
                </span>
              </div>
              <div className="flex items-start justify-between gap-3">
                <span className="text-ink-muted">Lokasi Anatomis</span>
                <span className="text-right font-semibold text-ink">
                  {study.anatomicalSite}
                </span>
              </div>
              <div className="flex items-start justify-between gap-3">
                <span className="text-ink-muted">Diameter Maksimal</span>
                <span className="tabular-nums text-right font-mono font-bold text-ink">
                  {study.lesionDiameter}
                </span>
              </div>
              <div className="flex items-start justify-between gap-3">
                <span className="text-ink-muted">Skor Keyakinan</span>
                <span className="tabular-nums text-right font-mono font-bold text-clinical-ink">
                  {formattedConfidence}% (v2.4)
                </span>
              </div>
            </div>

            <div className="flex flex-1 flex-col">
              <label
                htmlFor="doctorImpressionText"
                className="mb-1.5 text-xs font-bold text-ink"
              >
                Kesimpulan Ekspertise Radiologi (DPJP)
              </label>
              <textarea
                id="doctorImpressionText"
                rows={6}
                value={impression}
                onChange={(event) => setImpression(event.target.value)}
                className="mb-4 w-full flex-1 rounded-xl border border-line-strong bg-surface p-3 text-xs leading-relaxed text-ink focus:border-clinical focus:outline-none"
              />
            </div>

            <div className="mt-auto space-y-2">
              {study.stateCode === 'verified' ? (
                <div className="flex items-center gap-2 rounded-xl border border-clinical-border bg-clinical-soft px-3.5 py-2.5 text-xs font-semibold text-clinical-ink">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-clinical" />
                  <span>Lembar ekspertise telah disahkan dan diarsipkan ke SIMRS.</span>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowSignModal(true)}
                  className="inline-flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-clinical px-4 text-xs font-bold text-white shadow-xs transition-colors hover:bg-clinical-hover"
                >
                  <FileCheck2 className="h-4 w-4" />
                  <span>Sahkan &amp; Kirim ke SIMRS</span>
                </button>
              )}

              <button
                type="button"
                onClick={handleTogglePolygonEdit}
                className={`inline-flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border px-4 text-xs font-bold transition-colors ${
                  editPolygonMode
                    ? 'border-clinical-border bg-clinical-soft text-clinical-ink'
                    : 'border-line-strong bg-surface text-ink hover:bg-subtle'
                }`}
              >
                <PenLine className="h-4 w-4" />
                <span>
                  {editPolygonMode ? 'Selesai Koreksi Kontur ROI' : 'Koreksi Kontur Poligon ROI'}
                </span>
              </button>

              <Link
                to="/dashboard"
                className="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-xl border border-transparent text-xs font-semibold text-ink-secondary no-underline transition-colors hover:bg-subtle hover:text-ink"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Kembali ke Worklist Pemeriksaan</span>
              </Link>
            </div>
          </div>
        </aside>
      </div>

      {/* Modal Konfirmasi Tanda Tangan Digital DPJP */}
      {showSignModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="signModalTitle"
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/35 p-4 backdrop-blur-[1px]"
        >
          <div className="w-full max-w-md rounded-2xl border border-line bg-surface p-6 shadow-xl">
            <div className="mb-3 flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-clinical-border bg-clinical-soft text-clinical">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div>
                <h3 id="signModalTitle" className="text-sm font-extrabold text-ink">
                  Pengesahan Ekspertise Digital DPJP
                </h3>
                <p className="text-xs text-ink-muted">
                  Tanda tangan elektronik RSA-SHA256 · Integrasi SIMRS
                </p>
              </div>
            </div>

            <div className="mb-4 rounded-xl border border-line bg-subtle/70 p-3 text-xs text-ink-secondary">
              <div className="font-bold text-ink">
                {study.patientName} ({study.mrn})
              </div>
              <div className="tabular-nums mt-0.5 font-mono text-[11px] text-ink-muted">
                No. Aksesi: {study.id} · {study.modality}
              </div>
              <p className="mt-2 line-clamp-3 text-xs text-ink-secondary">
                {impression}
              </p>
            </div>

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                disabled={isSigning}
                onClick={() => setShowSignModal(false)}
                className="h-9 cursor-pointer rounded-xl border border-line-strong bg-surface px-4 text-xs font-bold text-ink-secondary hover:bg-subtle"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={isSigning}
                onClick={handleConfirmSignature}
                className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl bg-clinical px-4 text-xs font-bold text-white hover:bg-clinical-hover disabled:opacity-65"
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>
                  {isSigning ? 'Menyimpan ke SQLite3...' : 'Konfirmasi & Sahkan'}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function DoctorViewerPage() {
  const { studyId } = useParams();
  const { studies, selectedStudy, selectStudy } = useClinical();
  const navigate = useNavigate();

  const activeStudy =
    studies.find((item) => item.id === studyId) || selectedStudy || studies[0];

  function handleChangeStudy(nextStudyId) {
    selectStudy(nextStudyId);
    navigate(`/doctor/${nextStudyId}`);
  }

  return (
    <DoctorViewerWorkspace
      key={activeStudy.id}
      study={activeStudy}
      allStudies={studies}
      onChangeStudy={handleChangeStudy}
    />
  );
}
