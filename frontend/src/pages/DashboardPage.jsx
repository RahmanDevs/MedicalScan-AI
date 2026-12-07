import { animate, createScope } from 'animejs';
import {
  Activity,
  AlertCircle,
  ArrowUpRight,
  Check,
  CheckCircle2,
  Clock,
  Cpu,
  FileCheck2,
  HardDrive,
  Images,
  ScanEye,
  Search,
  ShieldCheck,
  Stethoscope,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ConfidencePill, StatusBadge } from '../components/ui/StatusBadge';
import { useClinical } from '../context/ClinicalContextObject';
import { STATE_STEP_INDEX, WORKFLOW_STEPS } from '../data/fallbackData';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';

const FILTER_OPTIONS = [
  { code: 'all', label: 'Semua' },
  { code: 'review', label: 'Menunggu Ekspertise' },
  { code: 'inference', label: 'Inferensi AI' },
  { code: 'ingestion', label: 'Antrean PACS' },
  { code: 'verified', label: 'Tervalidasi DPJP' },
];

const ROLE_BANNER_ICONS = {
  doctor: Stethoscope,
  admin: ShieldCheck,
  operator: Cpu,
};

export function DashboardPage() {
  const {
    activeRole,
    currentRole,
    studies,
    selectedStudy,
    selectStudy,
    validateStudy,
  } = useClinical();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [validatingId, setValidatingId] = useState(null);

  const inspectorRef = useRef(null);
  const reducedMotion = usePrefersReducedMotion();

  // Animasi minimal khusus pada panel inspeksi kanan saat studi atau peran berganti
  const inspectorChangeKey = `${selectedStudy?.id || 'none'}-${activeRole}`;
  useEffect(() => {
    if (reducedMotion || !inspectorRef.current) {
      return undefined;
    }

    const scope = createScope({ root: inspectorRef }).add(() => {
      animate(inspectorRef.current, {
        opacity: [0.68, 1],
        duration: 160,
        ease: 'outQuad',
      });
    });

    return () => scope.revert();
  }, [inspectorChangeKey, reducedMotion]);

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredStudies = studies.filter((study) => {
    const matchesStatus =
      statusFilter === 'all' ? true : study.stateCode === statusFilter;
    if (!matchesStatus) return false;
    if (!normalizedQuery) return true;

    return (
      study.patientName.toLowerCase().includes(normalizedQuery) ||
      study.mrn.toLowerCase().includes(normalizedQuery) ||
      study.id.toLowerCase().includes(normalizedQuery) ||
      study.modality.toLowerCase().includes(normalizedQuery) ||
      study.aiFinding.toLowerCase().includes(normalizedQuery)
    );
  });

  const pendingReviewCount = studies.filter((s) => s.stateCode === 'review').length;
  const completedInferenceCount = studies.filter(
    (s) => s.stateCode === 'review' || s.stateCode === 'verified'
  ).length;
  const verifiedCount = studies.filter((s) => s.stateCode === 'verified').length;

  const RoleIcon = ROLE_BANNER_ICONS[activeRole] || Stethoscope;
  const currentStepIndex = selectedStudy
    ? STATE_STEP_INDEX[selectedStudy.stateCode] || 1
    : 1;

  async function handleQuickValidate() {
    if (!selectedStudy) return;
    setValidatingId(selectedStudy.id);
    await validateStudy(selectedStudy.id);
    setValidatingId(null);
  }

  return (
    <div className="mx-auto max-w-[1600px] space-y-5">
      {/* Banner Peran Aktif */}
      <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-surface px-5 py-3.5 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-clinical-border bg-clinical-soft text-clinical">
            <RoleIcon className="h-4.5 w-4.5" />
          </div>
          <div>
            <h1 className="text-sm font-bold text-ink sm:text-base">
              {currentRole.bannerTitle}
            </h1>
            <p className="text-xs text-ink-muted">{currentRole.summary}</p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-clinical-border bg-clinical-soft px-3 py-1 text-xs font-semibold text-clinical-ink">
          <span className="h-1.5 w-1.5 rounded-full bg-clinical" />
          Terhubung ke SIMRS
        </span>
      </section>

      {/* Grid Utama: Worklist Kiri/Tengah + Panel Inspeksi Kanan */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        {/* Kolom Kerja Utama (8/12) */}
        <div className="space-y-5 xl:col-span-8">
          {/* 4 Kartu KPI Statis (Tenang, Tanpa Animasi Berlebihan) */}
          <section className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-line bg-surface p-4 shadow-xs">
              <div className="flex items-center justify-between text-xs font-semibold text-ink-muted">
                <span>Pemeriksaan Aktif</span>
                <Images className="h-4 w-4 text-ink-muted" />
              </div>
              <div className="tabular-nums mt-2 text-2xl font-extrabold text-ink">
                {studies.length}
              </div>
              <div className="mt-1.5 inline-flex items-center gap-1 text-xs font-semibold text-clinical-ink">
                <ArrowUpRight className="h-3.5 w-3.5 text-clinical" />
                <span>128 studi bulan ini</span>
              </div>
            </div>

            <div className="rounded-2xl border border-line bg-surface p-4 shadow-xs">
              <div className="flex items-center justify-between text-xs font-semibold text-ink-muted">
                <span>Inferensi AI Selesai</span>
                <CheckCircle2 className="h-4 w-4 text-clinical" />
              </div>
              <div className="tabular-nums mt-2 text-2xl font-extrabold text-ink">
                {completedInferenceCount}
              </div>
              <div className="mt-1.5 font-mono text-xs text-ink-muted">
                0,18 dtk / studi
              </div>
            </div>

            <div className="rounded-2xl border border-line bg-surface p-4 shadow-xs">
              <div className="flex items-center justify-between text-xs font-semibold text-ink-muted">
                <span>Menunggu Ekspertise</span>
                <Clock
                  className={`h-4 w-4 ${
                    pendingReviewCount > 0 ? 'text-critical' : 'text-clinical'
                  }`}
                />
              </div>
              <div
                className={`tabular-nums mt-2 text-2xl font-extrabold ${
                  pendingReviewCount > 0 ? 'text-critical' : 'text-clinical-ink'
                }`}
              >
                {pendingReviewCount}
              </div>
              <div
                className={`mt-1.5 inline-flex items-center gap-1 text-xs font-semibold ${
                  pendingReviewCount > 0 ? 'text-critical-ink' : 'text-clinical-ink'
                }`}
              >
                <AlertCircle className="h-3.5 w-3.5" />
                <span>
                  {pendingReviewCount > 0
                    ? `${pendingReviewCount} prioritas DPJP`
                    : `${verifiedCount} telah disahkan`}
                </span>
              </div>
            </div>

            <div className="rounded-2xl border border-line bg-surface p-4 shadow-xs">
              <div className="flex items-center justify-between text-xs font-semibold text-ink-muted">
                <span>Akurasi Segmentasi</span>
                <Activity className="h-4 w-4 text-clinical" />
              </div>
              <div className="tabular-nums mt-2 text-2xl font-extrabold text-clinical-ink">
                98,4%
              </div>
              <div className="mt-1.5 inline-flex items-center gap-1 text-xs font-semibold text-ink-secondary">
                <span>Dice Score · v2.4</span>
              </div>
            </div>
          </section>

          {/* Tabel Worklist Pemeriksaan Radiologi */}
          <section className="overflow-hidden rounded-2xl border border-line bg-surface shadow-xs">
            <div className="flex flex-col gap-3 border-b border-line p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
              <div>
                <h2 className="text-base font-bold text-ink">
                  Worklist Pemeriksaan Pasien
                </h2>
                <p className="text-xs text-ink-muted">
                  Pilih baris pemeriksaan untuk melihat tahapan pemrosesan dan tindakan
                  klinis.
                </p>
              </div>

              <div className="relative w-full sm:w-72">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-ink-muted" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder="Cari pasien, No. RM, atau No. Aksesi..."
                  aria-label="Cari pemeriksaan radiologi"
                  className="h-9 w-full rounded-xl border border-line-strong bg-subtle/60 pr-3 pl-9 text-xs text-ink placeholder:text-ink-muted focus:border-clinical focus:bg-surface focus:outline-none"
                />
              </div>
            </div>

            {/* Filter Status */}
            <div className="flex flex-wrap items-center gap-1.5 border-b border-line bg-canvas/50 px-4 py-2.5 sm:px-5">
              {FILTER_OPTIONS.map((option) => {
                const isActive = statusFilter === option.code;
                return (
                  <button
                    key={option.code}
                    type="button"
                    onClick={() => setStatusFilter(option.code)}
                    className={`cursor-pointer rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors ${
                      isActive
                        ? 'border-clinical-border bg-clinical-soft text-clinical-ink'
                        : 'border-transparent bg-transparent text-ink-secondary hover:bg-subtle hover:text-ink'
                    }`}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[740px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-line bg-subtle/40 text-[11px] font-bold tracking-wider text-ink-secondary uppercase">
                    <th className="px-4 py-3 sm:px-5">No. Aksesi</th>
                    <th className="px-4 py-3">Pasien &amp; No. RM</th>
                    <th className="px-4 py-3">Modalitas</th>
                    <th className="px-4 py-3">Temuan Radiologi AI</th>
                    <th className="px-4 py-3">Keyakinan AI</th>
                    <th className="px-4 py-3">Status Pemeriksaan</th>
                    <th className="px-4 py-3 sm:pr-5">Waktu</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line text-xs">
                  {filteredStudies.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-5 py-10 text-center">
                        <p className="text-sm font-semibold text-ink">
                          Tidak ada studi yang cocok dengan pencarian Anda.
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            setSearchQuery('');
                            setStatusFilter('all');
                          }}
                          className="mt-2 cursor-pointer text-xs font-semibold text-clinical hover:underline"
                        >
                          Atur ulang filter worklist
                        </button>
                      </td>
                    </tr>
                  ) : (
                    filteredStudies.map((study) => {
                      const isSelected = selectedStudy?.id === study.id;
                      const isCriticalPriority =
                        study.priority === 'high' && study.stateCode === 'review';

                      return (
                        <tr
                          key={study.id}
                          onClick={() => selectStudy(study.id)}
                          className={`cursor-pointer transition-colors ${
                            isSelected
                              ? 'bg-clinical-soft/75'
                              : 'hover:bg-subtle/50'
                          }`}
                        >
                          <td className="px-4 py-3.5 sm:px-5">
                            <span className="tabular-nums font-mono font-bold text-ink">
                              {study.id}
                            </span>
                          </td>
                          <td className="px-4 py-3.5">
                            <div className="font-bold text-ink">{study.patientName}</div>
                            <div className="tabular-nums font-mono text-[11px] text-ink-muted">
                              {study.patientAge} th · {study.mrn}
                            </div>
                          </td>
                          <td className="px-4 py-3.5">
                            <span className="inline-block rounded-md border border-line bg-subtle px-2 py-0.5 text-[11px] font-bold text-ink-secondary">
                              {study.modality}
                            </span>
                          </td>
                          <td className="px-4 py-3.5">
                            {isCriticalPriority ? (
                              <span className="inline-flex items-center gap-1.5 font-semibold text-critical-ink">
                                <AlertCircle className="h-3.5 w-3.5 shrink-0 text-critical" />
                                <span>{study.aiFinding}</span>
                              </span>
                            ) : (
                              <span className="font-medium text-ink-secondary">
                                {study.aiFinding}
                              </span>
                            )}
                          </td>
                          <td className="px-4 py-3.5">
                            <ConfidencePill
                              value={study.confidencePct}
                              stateCode={study.stateCode}
                            />
                          </td>
                          <td className="px-4 py-3.5">
                            <StatusBadge stateCode={study.stateCode} />
                          </td>
                          <td className="tabular-nums px-4 py-3.5 font-mono text-ink-muted sm:pr-5">
                            {study.createdTime}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </div>

        {/* Kolom Inspeksi Alur Pemeriksaan (4/12) */}
        <aside className="xl:col-span-4">
          <div
            ref={inspectorRef}
            className="flex h-full flex-col justify-between rounded-2xl border border-line bg-surface p-5 shadow-xs"
          >
            <div>
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h2 className="text-sm font-bold text-ink">
                    Tahapan Pemrosesan Studi
                  </h2>
                  <p className="text-xs text-ink-muted">
                    Status alur DICOM hingga pengesahan SIMRS
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full border border-clinical-border bg-clinical-soft px-2.5 py-0.5 text-[11px] font-semibold text-clinical-ink">
                  Aktif
                </span>
              </div>

              {selectedStudy && (
                <>
                  {/* Kartu Ringkasan Pasien Terpilih */}
                  <div className="mb-5 rounded-xl border border-line bg-subtle/60 p-3.5">
                    <div className="mb-1.5 flex items-center justify-between gap-2">
                      <span className="tabular-nums font-mono text-xs font-bold text-ink">
                        {selectedStudy.id}
                      </span>
                      <span className="rounded-md border border-line-strong bg-surface px-2 py-0.5 text-[11px] font-bold text-ink">
                        {selectedStudy.modality}
                      </span>
                    </div>
                    <div className="text-sm font-bold text-ink">
                      {selectedStudy.patientName} ({selectedStudy.patientAge} th)
                    </div>
                    <div className="tabular-nums mt-0.5 font-mono text-[11px] text-ink-muted">
                      No. RM: {selectedStudy.mrn} · {selectedStudy.scanner}
                    </div>
                    <p
                      className={`mt-2 text-xs font-medium ${
                        selectedStudy.stateCode === 'review' &&
                        selectedStudy.priority === 'high'
                          ? 'text-critical-ink'
                          : 'text-ink-secondary'
                      }`}
                    >
                      {selectedStudy.aiFinding}
                    </p>
                  </div>

                  {/* Stepper Vertikal 4 Tahap */}
                  <ol className="relative mb-6 space-y-4 pl-6 before:absolute before:top-2 before:bottom-2 before:left-[7px] before:w-0.5 before:bg-line">
                    {WORKFLOW_STEPS.map((step) => {
                      const isVerifiedAllDone =
                        selectedStudy.stateCode === 'verified' && step.stepNumber <= 4;
                      const isCompleted =
                        isVerifiedAllDone || step.stepNumber < currentStepIndex;
                      const isCurrent =
                        !isVerifiedAllDone && step.stepNumber === currentStepIndex;
                      const isAlertStep =
                        isCurrent && selectedStudy.stateCode === 'review';

                      return (
                        <li key={step.code} className="relative">
                          <span
                            className={`absolute top-0.5 -left-6 flex h-4 w-4 items-center justify-center rounded-full border-2 ${
                              isCompleted
                                ? 'border-clinical bg-clinical text-white'
                                : isAlertStep
                                  ? 'border-critical bg-critical text-white ring-4 ring-critical-soft'
                                  : isCurrent
                                    ? 'border-clinical bg-surface ring-4 ring-clinical-soft'
                                    : 'border-line-strong bg-surface'
                            }`}
                          >
                            {isCompleted ? (
                              <Check className="h-2.5 w-2.5 stroke-[3]" />
                            ) : isCurrent && !isAlertStep ? (
                              <span className="h-1.5 w-1.5 rounded-full bg-clinical" />
                            ) : null}
                          </span>

                          <div className="flex items-center justify-between gap-2">
                            <span
                              className={`text-xs font-bold ${
                                isAlertStep
                                  ? 'text-critical-ink'
                                  : isCompleted || isCurrent
                                    ? 'text-ink'
                                    : 'text-ink-muted'
                              }`}
                            >
                              {step.title}
                            </span>
                            <span
                              className={`rounded px-1.5 py-0.5 text-[10px] font-bold uppercase ${
                                isAlertStep
                                  ? 'bg-critical-soft text-critical-ink border border-critical-border'
                                  : 'border border-line bg-subtle text-ink-secondary'
                              }`}
                            >
                              {step.actor}
                            </span>
                          </div>
                          <p className="mt-0.5 text-[11px] leading-relaxed text-ink-muted">
                            {step.description}
                          </p>
                        </li>
                      );
                    })}
                  </ol>
                </>
              )}
            </div>

            {/* Kotak Tindakan Dinamis Berdasarkan Peran Aktif */}
            <div className="rounded-xl border border-line bg-canvas/70 p-4">
              <div className="mb-3 flex items-center gap-2 text-xs font-bold text-ink">
                <FileCheck2 className="h-4 w-4 text-clinical" />
                <span>Tindakan Tersedia ({currentRole.shortLabel})</span>
              </div>

              {activeRole === 'doctor' && selectedStudy && (
                <div className="space-y-2">
                  {selectedStudy.stateCode === 'review' ? (
                    <>
                      <Link
                        to={`/doctor/${selectedStudy.id}`}
                        className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-clinical px-4 text-xs font-bold text-white no-underline shadow-xs transition-colors hover:bg-clinical-hover"
                      >
                        <ScanEye className="h-4 w-4" />
                        <span>Buka DICOM AI Viewer</span>
                      </Link>
                      <button
                        type="button"
                        disabled={validatingId === selectedStudy.id}
                        onClick={handleQuickValidate}
                        className="inline-flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-line-strong bg-surface px-4 text-xs font-bold text-ink transition-colors hover:bg-subtle disabled:opacity-60"
                      >
                        <CheckCircle2 className="h-4 w-4 text-clinical" />
                        <span>
                          {validatingId === selectedStudy.id
                            ? 'Menyimpan Pengesahan...'
                            : 'Validasi Cepat & Sahkan'}
                        </span>
                      </button>
                    </>
                  ) : selectedStudy.stateCode === 'verified' ? (
                    <>
                      <div className="flex items-center gap-2 rounded-xl border border-clinical-border bg-clinical-soft px-3 py-2.5 text-xs font-semibold text-clinical-ink">
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-clinical" />
                        <span>Ekspertise telah disahkan oleh DPJP.</span>
                      </div>
                      <Link
                        to={`/doctor/${selectedStudy.id}`}
                        className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-line-strong bg-surface px-4 text-xs font-bold text-ink no-underline transition-colors hover:bg-subtle"
                      >
                        <FileCheck2 className="h-4 w-4 text-clinical" />
                        <span>Lihat Lembar Ekspertise SIMRS</span>
                      </Link>
                    </>
                  ) : (
                    <>
                      <div className="rounded-xl border border-line bg-surface px-3 py-2.5 text-xs text-ink-secondary">
                        Studi sedang berada pada tahap{' '}
                        <span className="font-semibold text-ink">
                          {selectedStudy.stateCode === 'ingestion'
                            ? 'Penerimaan PACS'
                            : 'Inferensi AI'}
                        </span>
                        .
                      </div>
                      <Link
                        to={`/doctor/${selectedStudy.id}`}
                        className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-line-strong bg-surface px-4 text-xs font-bold text-ink no-underline transition-colors hover:bg-subtle"
                      >
                        <ScanEye className="h-4 w-4 text-ink-muted" />
                        <span>Pratinjau di DICOM Viewer</span>
                      </Link>
                    </>
                  )}
                </div>
              )}

              {activeRole === 'admin' && (
                <div className="space-y-2">
                  <Link
                    to="/admin#audit-section"
                    className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-clinical px-4 text-xs font-bold text-white no-underline shadow-xs transition-colors hover:bg-clinical-hover"
                  >
                    <ShieldCheck className="h-4 w-4" />
                    <span>Inspeksi Audit Trail UU PDP</span>
                  </Link>
                  <Link
                    to="/admin"
                    className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-line-strong bg-surface px-4 text-xs font-bold text-ink no-underline transition-colors hover:bg-subtle"
                  >
                    <HardDrive className="h-4 w-4 text-ink-secondary" />
                    <span>Pantau Gateway DICOM / PACS</span>
                  </Link>
                </div>
              )}

              {activeRole === 'operator' && (
                <div className="space-y-2">
                  <Link
                    to="/operator#pipeline-section"
                    className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-clinical px-4 text-xs font-bold text-white no-underline shadow-xs transition-colors hover:bg-clinical-hover"
                  >
                    <Cpu className="h-4 w-4" />
                    <span>Buka Antrean Active Learning</span>
                  </Link>
                  <Link
                    to="/operator"
                    className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-line-strong bg-surface px-4 text-xs font-bold text-ink no-underline transition-colors hover:bg-subtle"
                  >
                    <Activity className="h-4 w-4 text-ink-secondary" />
                    <span>Telemetri GPU &amp; Drift Model</span>
                  </Link>
                </div>
              )}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
