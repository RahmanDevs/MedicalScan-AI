import { animate, createScope, stagger } from 'animejs';
import {
  ArrowRight,
  Building2,
  Eye,
  EyeOff,
  HeartPulse,
  Lock,
  Mail,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ToastContainer } from '../components/ui/ToastContainer';
import { useClinical } from '../context/ClinicalContextObject';
import { useLenis } from '../hooks/useLenis';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';

export function LoginPage() {
  const [email, setEmail] = useState('farhan.rad@rs-medai.id');
  const [password, setPassword] = useState('medscan-radiologi');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberWorkstation, setRememberWorkstation] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const pageRef = useRef(null);
  const cardRef = useRef(null);
  const navigate = useNavigate();
  const reducedMotion = usePrefersReducedMotion();
  const { pushToast, switchRole } = useClinical();

  useLenis(true);

  useEffect(() => {
    if (reducedMotion || !pageRef.current) {
      return undefined;
    }

    const scope = createScope({ root: pageRef }).add(() => {
      animate('[data-login-anim]', {
        opacity: [0, 1],
        translateY: [14, 0],
        duration: 520,
        delay: stagger(70),
        ease: 'outCubic',
      });
    });

    return () => scope.revert();
  }, [reducedMotion]);

  function completeSignIn() {
    switchRole('doctor');

    if (reducedMotion || !cardRef.current) {
      navigate('/dashboard');
      return;
    }

    animate(cardRef.current, {
      opacity: [1, 0],
      translateY: [0, -8],
      duration: 180,
      ease: 'outQuad',
      onComplete: () => {
        navigate('/dashboard');
      },
    });
  }

  function handleSubmit(event) {
    event.preventDefault();
    if (!email.trim() || !password) {
      pushToast({
        title: 'Kredensial Belum Lengkap',
        message: 'Mohon isi email institusi dan kata sandi workstation Anda.',
        tone: 'critical',
      });
      return;
    }

    setIsSubmitting(true);
    window.setTimeout(() => {
      setIsSubmitting(false);
      completeSignIn();
    }, 380);
  }

  function handleSsoLogin() {
    setIsSubmitting(true);
    pushToast({
      title: 'Autentikasi SSO Rumah Sakit',
      message: 'Memverifikasi sesi SAML Instalasi Radiologi...',
      tone: 'info',
    });
    window.setTimeout(() => {
      setIsSubmitting(false);
      completeSignIn();
    }, 450);
  }

  function handleForgotPassword() {
    pushToast({
      title: 'Pemulihan Akses SIMRS',
      message: 'Hubungi Helpdesk IT & PACS Rumah Sakit (ekstensi 104) untuk pengaturan ulang sandi.',
      tone: 'info',
    });
  }

  return (
    <div
      ref={pageRef}
      className="flex min-h-screen items-center justify-center bg-canvas px-4 py-6 sm:px-6 lg:px-10"
    >
      <main
        ref={cardRef}
        className="w-full max-w-6xl overflow-hidden rounded-3xl border border-line bg-surface shadow-xl shadow-ink/[0.04]"
      >
        {/* Garis aksen klinis tipis di bagian atas kartu */}
        <div className="flex h-1 w-full">
          <div className="flex-1 bg-clinical" />
          <div className="w-24 bg-critical/80" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Kolom Kiri: Identitas Institusi & Ringkasan Layanan Radiologi */}
          <section className="flex flex-col justify-between border-b border-line bg-subtle/45 p-7 sm:p-10 lg:col-span-6 lg:border-r lg:border-b-0 lg:p-12">
            <div>
              <div data-login-anim="" className="mb-5 flex items-center gap-3.5">
                <img
                  src="/brand.png"
                  alt="Logo RSUD MedScan AI"
                  className="h-14 w-14 rounded-2xl border border-line bg-surface object-contain p-1.5 shadow-xs"
                />
                <div>
                  <div className="text-lg font-extrabold tracking-tight text-ink">
                    MedScan AI
                  </div>
                  <div className="text-xs font-semibold text-ink-secondary">
                    Portal Radiologi Klinis
                  </div>
                </div>
              </div>

              <div data-login-anim="" className="mb-4 flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-clinical-border bg-clinical-soft px-3 py-1 text-xs font-semibold text-clinical-ink">
                  <span className="h-2 w-2 rounded-full bg-clinical" />
                  Sistem Aktif · v1.0
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-critical-border bg-critical-soft px-3 py-1 text-xs font-semibold text-critical-ink">
                  <HeartPulse className="h-3.5 w-3.5 text-critical" />
                  Instalasi Radiologi
                </span>
              </div>

              <div data-login-anim="">
                <h1 className="text-2xl leading-snug font-extrabold tracking-tight text-ink sm:text-3xl">
                  Portal Diagnostik Radiologi Berbasis AI untuk{' '}
                  <span className="text-clinical">Rumah Sakit</span>
                </h1>
                <p className="mt-3 text-sm leading-relaxed text-ink-secondary sm:text-[15px]">
                  Sistem bantu analisis citra CT-Scan, X-Ray, dan MRI untuk mempercepat
                  triase pemeriksaan serta pengesahan lembar ekspertise dokter spesialis
                  radiologi.
                </p>
              </div>

              <div data-login-anim="" className="mt-7 space-y-3">
                <div className="flex items-start gap-3.5 rounded-2xl border border-line bg-surface p-4">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-clinical-border bg-clinical-soft text-clinical">
                    <ShieldCheck className="h-4.5 w-4.5" />
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-ink">
                      Kepatuhan UU PDP &amp; Enkripsi Rekam Medis
                    </h2>
                    <p className="mt-0.5 text-xs leading-relaxed text-ink-muted">
                      Anonimisasi metadata DICOM otomatis dan pencatatan jejak audit
                      terverifikasi di jaringan internal rumah sakit.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5 rounded-2xl border border-line bg-surface p-4">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-clinical-border bg-clinical-soft text-clinical">
                    <Zap className="h-4.5 w-4.5" />
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-ink">
                      Inferensi Cepat &amp; Segmentasi Lesi Otomatis
                    </h2>
                    <p className="mt-0.5 text-xs leading-relaxed text-ink-muted">
                      Pemetaan kontur area temuan dan perhitungan skor keyakinan AI dalam
                      hitungan sub-detik per seri citra.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5 rounded-2xl border border-line bg-surface p-4">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-critical-border bg-critical-soft text-critical">
                    <Building2 className="h-4.5 w-4.5" />
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-ink">
                      Integrasi Gateway DICOM / PACS &amp; SIMRS
                    </h2>
                    <p className="mt-0.5 text-xs leading-relaxed text-ink-muted">
                      Terhubung langsung ke modalitas CT/MRI dan alur pengesahan tanda
                      tangan digital DPJP.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <footer
              data-login-anim=""
              className="mt-8 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-4 text-xs text-ink-muted"
            >
              <span>&copy; 2026 MedScan AI · Instalasi Radiologi</span>
              <span>Standar DICOM v3.0 &amp; HL7</span>
            </footer>
          </section>

          {/* Kolom Kanan: Formulir Masuk Workstation Klinis */}
          <section className="flex flex-col justify-center bg-surface p-7 sm:p-10 lg:col-span-6 lg:p-14">
            <div data-login-anim="" className="mb-7">
              <span className="inline-block rounded-md border border-clinical-border bg-clinical-soft px-2.5 py-1 text-[11px] font-bold tracking-wider text-clinical-ink uppercase">
                Akses Staf Terotorisasi
              </span>
              <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-ink">
                Masuk ke Workstation Radiologi
              </h2>
              <p className="mt-1.5 text-sm text-ink-muted">
                Gunakan email institusi atau kredensial SIMRS Anda untuk membuka worklist
                pemeriksaan.
              </p>
            </div>

            <form data-login-anim="" onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="workEmail"
                  className="mb-1.5 block text-xs font-bold text-ink-secondary"
                >
                  Email Institusi / ID Pegawai
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-ink-muted" />
                  <input
                    id="workEmail"
                    type="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="nama@rs-medai.id"
                    required
                    className="h-11 w-full rounded-xl border border-line-strong bg-surface pr-4 pl-10 text-sm text-ink transition-colors placeholder:text-ink-muted/70 focus:border-clinical focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label
                    htmlFor="accountPassword"
                    className="block text-xs font-bold text-ink-secondary"
                  >
                    Kata Sandi
                  </label>
                  <button
                    type="button"
                    onClick={handleForgotPassword}
                    className="cursor-pointer text-xs font-semibold text-clinical transition-colors hover:text-critical hover:underline"
                  >
                    Lupa kata sandi?
                  </button>
                </div>
                <div className="relative">
                  <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-ink-muted" />
                  <input
                    id="accountPassword"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder="Masukkan kata sandi"
                    required
                    className="h-11 w-full rounded-xl border border-line-strong bg-surface pr-11 pl-10 text-sm text-ink transition-colors placeholder:text-ink-muted/70 focus:border-clinical focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={
                      showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'
                    }
                    className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer rounded-md p-1 text-ink-muted hover:text-ink"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between pt-1">
                <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-ink-secondary">
                  <input
                    type="checkbox"
                    checked={rememberWorkstation}
                    onChange={(event) => setRememberWorkstation(event.target.checked)}
                    className="h-4 w-4 rounded border-line-strong accent-clinical"
                  />
                  <span>Ingat workstation ini selama 12 jam</span>
                </label>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-clinical px-5 text-sm font-bold text-white shadow-sm shadow-clinical/25 transition-colors hover:bg-clinical-hover disabled:cursor-wait disabled:opacity-70"
              >
                <span>
                  {isSubmitting ? 'Memverifikasi Kredensial...' : 'Masuk ke Worklist Radiologi'}
                </span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            <div data-login-anim="" className="mt-6">
              <div className="relative my-5 flex items-center">
                <div className="flex-1 border-t border-line" />
                <span className="px-3 text-[11px] font-semibold tracking-wider text-ink-muted uppercase">
                  Atau masuk dengan
                </span>
                <div className="flex-1 border-t border-line" />
              </div>

              <button
                type="button"
                disabled={isSubmitting}
                onClick={handleSsoLogin}
                className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2.5 rounded-xl border border-line-strong bg-surface px-4 text-xs font-bold text-ink transition-colors hover:bg-subtle disabled:opacity-70 sm:text-sm"
              >
                <ShieldCheck className="h-4 w-4 text-clinical" />
                <span>Masuk melalui SSO Rumah Sakit (SAML / Okta)</span>
              </button>

              <p className="mt-6 flex items-center justify-center gap-1.5 text-center text-xs text-ink-muted">
                <ShieldCheck className="h-3.5 w-3.5 text-clinical" />
                <span>
                  Sesi terenkripsi · Sesuai tata kelola keamanan data rekam medis pasien
                </span>
              </p>
            </div>
          </section>
        </div>
      </main>

      <ToastContainer />
    </div>
  );
}
