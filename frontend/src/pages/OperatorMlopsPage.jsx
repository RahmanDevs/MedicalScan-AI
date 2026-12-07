import { animate, createScope } from 'animejs';
import {
  Activity,
  CheckCircle2,
  Cpu,
  DatabaseZap,
  PlayCircle,
  Thermometer,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useClinical } from '../context/ClinicalContextObject';
import {
  ACTIVE_LEARNING_QUEUE,
  GPU_NODES,
  MODEL_REGISTRY,
} from '../data/fallbackData';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';

export function OperatorMlopsPage() {
  const { pushToast } = useClinical();
  const [trainingStage, setTrainingStage] = useState('idle');
  const [registryModels, setRegistryModels] = useState(MODEL_REGISTRY);

  const gpuSectionRef = useRef(null);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (reducedMotion || !gpuSectionRef.current) {
      return undefined;
    }

    const scope = createScope({ root: gpuSectionRef }).add(() => {
      const bars = gpuSectionRef.current.querySelectorAll('[data-vram-bar]');
      bars.forEach((bar) => {
        const targetWidth = bar.getAttribute('data-vram-bar') || '0%';
        animate(bar, {
          width: ['0%', targetWidth],
          duration: 450,
          ease: 'outCubic',
        });
      });
    });

    return () => scope.revert();
  }, [reducedMotion]);

  function handleStartRetraining() {
    if (trainingStage === 'running' || trainingStage === 'done') return;

    setTrainingStage('running');
    window.setTimeout(() => {
      setTrainingStage('done');
      setRegistryModels((prev) =>
        prev.map((model) =>
          model.isProduction
            ? model
            : { ...model, releaseStatus: 'Tervalidasi (Siap Promosi)' }
        )
      );
      pushToast({
        title: 'Pelatihan Ulang v2.5 Selesai',
        message:
          '38 studi koreksi dokter berhasil diintegrasikan. Dice Score kandidat mencapai 99,1%.',
        tone: 'success',
      });
    }, 1100);
  }

  return (
    <div className="mx-auto max-w-[1600px] space-y-6">
      {/* Banner Operasional Model & Server */}
      <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-surface px-5 py-4 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-clinical-border bg-clinical-soft text-clinical">
            <Cpu className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-base font-extrabold text-ink">
              Pemeliharaan Engine AI, Telemetri Server GPU &amp; Model Registry
            </h1>
            <p className="text-xs text-ink-muted">
              Pemantauan utilisasi perangkat keras inferensi, antrean koreksi kontur DPJP,
              dan evaluasi drift model radiologi.
            </p>
          </div>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full border border-clinical-border bg-clinical-soft px-3 py-1 text-xs font-semibold text-clinical-ink">
          <span className="h-2 w-2 rounded-full bg-clinical" />
          Klaster 2x RTX A6000 Optimal
        </span>
      </section>

      {/* Seksi 1: Telemetri Klaster GPU */}
      <section ref={gpuSectionRef} className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {GPU_NODES.map((gpu) => {
          const isHot = gpu.tempC >= 78;
          return (
            <div
              key={gpu.id}
              className="rounded-2xl border border-line bg-surface p-5 shadow-xs"
            >
              <div className="mb-1 flex items-center justify-between gap-2">
                <h2 className="text-sm font-bold text-ink">{gpu.name}</h2>
                <span
                  className={`tabular-nums inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-semibold ${
                    isHot
                      ? 'border-critical-border bg-critical-soft text-critical-ink'
                      : 'border-clinical-border bg-clinical-soft text-clinical-ink'
                  }`}
                >
                  <Thermometer className="h-3 w-3" />
                  {gpu.status} ({gpu.tempC}°C)
                </span>
              </div>

              <p className="mb-3 text-xs text-ink-muted">{gpu.role}</p>

              <div className="mb-1.5 flex items-center justify-between text-xs">
                <span className="text-ink-secondary">Penggunaan VRAM</span>
                <span className="tabular-nums font-mono font-bold text-ink">
                  {gpu.vramUsedGb.toFixed(1).replace('.', ',')} GB /{' '}
                  {gpu.vramTotalGb.toFixed(1).replace('.', ',')} GB ({gpu.vramPct}%)
                </span>
              </div>

              <div className="h-2 w-full overflow-hidden rounded-full bg-subtle">
                <div
                  data-vram-bar={`${gpu.vramPct}%`}
                  style={{ width: `${gpu.vramPct}%` }}
                  className="h-full rounded-full bg-clinical"
                />
              </div>

              <div className="tabular-nums mt-3 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-ink-muted">
                <span>Beban Inti: {gpu.coreLoadPct}%</span>
                <span>Daya: {gpu.powerW}</span>
                <span>Kipas: {gpu.fanPct}%</span>
              </div>
            </div>
          );
        })}
      </section>

      {/* Seksi 2: Antrean Active Learning & Koreksi Masker Klinis */}
      <section
        id="pipeline-section"
        className="overflow-hidden rounded-2xl border border-line bg-surface shadow-xs"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
          <div>
            <h2 className="flex items-center gap-2 text-base font-bold text-ink">
              <DatabaseZap className="h-4 w-4 text-clinical" />
              <span>Antrean Active Learning &amp; Koreksi Kontur Klinis</span>
            </h2>
            <p className="text-xs text-ink-muted">
              38 studi yang telah dikoreksi DPJP siap masuk ke siklus pelatihan inkremental
              Model v2.5.
            </p>
          </div>

          <button
            type="button"
            disabled={trainingStage === 'running' || trainingStage === 'done'}
            onClick={handleStartRetraining}
            className={`inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl px-3.5 text-xs font-bold transition-colors ${
              trainingStage === 'done'
                ? 'border border-clinical-border bg-clinical-soft text-clinical-ink'
                : 'bg-clinical text-white shadow-xs hover:bg-clinical-hover disabled:opacity-70'
            }`}
          >
            {trainingStage === 'done' ? (
              <>
                <CheckCircle2 className="h-4 w-4 text-clinical" />
                <span>Fine-Tuning Selesai (v2.5 Siap)</span>
              </>
            ) : (
              <>
                <PlayCircle className="h-4 w-4" />
                <span>
                  {trainingStage === 'running'
                    ? 'Melatih Bobot LoRA...'
                    : 'Mulai Fine-Tuning v2.5'}
                </span>
              </>
            )}
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[740px] border-collapse text-left">
            <thead>
              <tr className="border-b border-line bg-subtle/40 text-[11px] font-bold tracking-wider text-ink-secondary uppercase">
                <th className="px-5 py-3">No. Aksesi</th>
                <th className="px-4 py-3">Modalitas</th>
                <th className="px-4 py-3">Kasus Anomali / Edge Case</th>
                <th className="px-4 py-3">Koreksi Dokter Radiologi</th>
                <th className="px-4 py-3">Dice Baseline</th>
                <th className="px-5 py-3">Status Dataset</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line text-xs">
              {ACTIVE_LEARNING_QUEUE.map((row) => (
                <tr key={row.studyId} className="hover:bg-subtle/40">
                  <td className="px-5 py-3.5">
                    <code className="tabular-nums rounded bg-subtle px-2 py-0.5 font-mono text-[11px] font-bold text-ink">
                      {row.studyId}
                    </code>
                  </td>
                  <td className="px-4 py-3.5 font-semibold text-ink">
                    {row.modality}
                  </td>
                  <td className="px-4 py-3.5 text-ink-secondary">{row.edgeCase}</td>
                  <td className="px-4 py-3.5 text-ink-secondary">{row.correction}</td>
                  <td className="tabular-nums px-4 py-3.5 font-mono font-semibold text-ink">
                    {row.diceBaseline}
                  </td>
                  <td className="px-5 py-3.5">
                    <span
                      className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                        row.status === 'Tervalidasi' || trainingStage === 'done'
                          ? 'border-clinical-border bg-clinical-soft text-clinical-ink'
                          : 'border-line-strong bg-subtle text-ink-secondary'
                      }`}
                    >
                      {trainingStage === 'done' ? 'Terintegrasi v2.5' : row.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Seksi 3: Model Registry & Evaluasi Drift */}
      <section
        id="drift-section"
        className="overflow-hidden rounded-2xl border border-line bg-surface shadow-xs"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
          <div>
            <h2 className="flex items-center gap-2 text-base font-bold text-ink">
              <Activity className="h-4 w-4 text-clinical" />
              <span>Model Registry &amp; Evaluasi Drift</span>
            </h2>
            <p className="text-xs text-ink-muted">
              Perbandingan performa model produksi aktif terhadap kandidat staging.
            </p>
          </div>
          <span className="rounded-lg border border-line bg-subtle px-2.5 py-1 text-[11px] font-semibold text-ink-secondary">
            Kerangka Evaluasi Klinis v1.2
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[740px] border-collapse text-left">
            <thead>
              <tr className="border-b border-line bg-subtle/40 text-[11px] font-bold tracking-wider text-ink-secondary uppercase">
                <th className="px-5 py-3">Versi Model</th>
                <th className="px-4 py-3">Status Rilis</th>
                <th className="px-4 py-3">Dice Similarity (DSC)</th>
                <th className="px-4 py-3">Sensitivitas</th>
                <th className="px-4 py-3">Rasio Positif Palsu</th>
                <th className="px-5 py-3">Latensi Rata-rata</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line text-xs">
              {registryModels.map((model) => (
                <tr key={model.version} className="hover:bg-subtle/40">
                  <td className="px-5 py-3.5 font-bold text-ink">{model.version}</td>
                  <td className="px-4 py-3.5">
                    <span
                      className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                        model.isProduction
                          ? 'border-clinical-border bg-clinical-soft text-clinical-ink'
                          : 'border-line-strong bg-subtle text-ink'
                      }`}
                    >
                      {model.releaseStatus}
                    </span>
                  </td>
                  <td className="tabular-nums px-4 py-3.5 font-mono font-bold text-clinical-ink">
                    {model.diceScore}
                  </td>
                  <td className="tabular-nums px-4 py-3.5 font-mono text-ink">
                    {model.sensitivity}
                  </td>
                  <td className="tabular-nums px-4 py-3.5 font-mono text-ink-secondary">
                    {model.falsePositiveRate}
                  </td>
                  <td className="tabular-nums px-5 py-3.5 font-mono text-ink-secondary">
                    {model.avgLatency}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
