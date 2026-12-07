import { Cpu, LogOut, Menu, ShieldCheck, Stethoscope } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useClinical } from '../../context/ClinicalContextObject';

const ROLE_OPTIONS = [
  { code: 'doctor', label: 'Dokter', Icon: Stethoscope, targetRoute: '/doctor' },
  { code: 'admin', label: 'Admin', Icon: ShieldCheck, targetRoute: '/admin' },
  { code: 'operator', label: 'Operator', Icon: Cpu, targetRoute: '/operator' },
];

export function Topbar({ onToggleMobileNav }) {
  const { activeRole, currentRole, dbStatus, switchRole } = useClinical();
  const location = useLocation();
  const navigate = useNavigate();

  function handleRoleClick(option) {
    switchRole(option.code);
    if (location.pathname !== '/dashboard') {
      navigate(option.targetRoute);
    }
  }

  return (
    <header className="sticky top-0 z-30 flex h-[70px] w-full items-center justify-between border-b border-line bg-surface px-4 lg:px-6">
      {/* Kiri: Tombol Menu Mobile & Identitas Brand */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onToggleMobileNav}
          aria-label="Buka menu navigasi"
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-line bg-surface text-ink-secondary transition-colors hover:bg-subtle hover:text-ink lg:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>

        <Link to="/dashboard" className="flex items-center gap-2.5 no-underline">
          <img
            src="/brand.png"
            alt="Logo RSUD MedScan AI"
            className="h-9 w-9 rounded-lg border border-line bg-surface object-contain p-0.5"
          />
          <div>
            <span className="block text-sm font-extrabold tracking-tight text-ink sm:text-base">
              MedScan AI
            </span>
            <span className="block text-[11px] font-medium text-ink-muted">
              Portal Radiologi Klinis
            </span>
          </div>
        </Link>
      </div>

      {/* Tengah: Pengalih Peran Staf Rumah Sakit */}
      <div
        role="group"
        aria-label="Pilihan peran klinis"
        className="hidden items-center gap-1 rounded-xl border border-line bg-subtle p-1 md:flex"
      >
        <span className="px-2 text-[11px] font-bold tracking-wider text-ink-muted uppercase">
          Peran
        </span>
        {ROLE_OPTIONS.map((option) => {
          const isActive = activeRole === option.code;
          const Icon = option.Icon;
          const activeClass =
            option.code === 'doctor'
              ? 'border-clinical-border bg-clinical-soft text-clinical-ink shadow-xs'
              : 'border-line-strong bg-surface text-ink shadow-xs';

          return (
            <button
              key={option.code}
              type="button"
              onClick={() => handleRoleClick(option)}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                isActive
                  ? activeClass
                  : 'border-transparent bg-transparent text-ink-secondary hover:bg-surface/70 hover:text-ink'
              }`}
            >
              <Icon
                className={`h-3.5 w-3.5 ${
                  isActive && option.code === 'doctor'
                    ? 'text-clinical'
                    : isActive
                      ? 'text-ink'
                      : 'text-ink-muted'
                }`}
              />
              <span>{option.label}</span>
            </button>
          );
        })}
      </div>

      {/* Kanan: Status Database & Profil Aktif */}
      <div className="flex items-center gap-3">
        <div
          className={`hidden items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold sm:inline-flex ${
            dbStatus === 'connected'
              ? 'border-clinical-border bg-clinical-soft text-clinical-ink'
              : 'border-line bg-subtle text-ink-secondary'
          }`}
        >
          <span
            className={`h-2 w-2 rounded-full ${
              dbStatus === 'connected' ? 'bg-clinical' : 'bg-ink-muted'
            }`}
          />
          <span>
            {dbStatus === 'connected' ? 'FastAPI · SQLite3' : 'Mode Simulasi Lokal'}
          </span>
        </div>

        <div className="flex items-center gap-2.5 border-l border-line pl-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-clinical-border bg-clinical-soft text-xs font-bold text-clinical-ink">
            {currentRole.initials}
          </div>
          <div className="hidden text-left xl:block">
            <div className="text-xs font-bold text-ink">
              {currentRole.defaultUserName}
            </div>
            <div className="text-[11px] font-medium text-ink-muted">
              {currentRole.name}
            </div>
          </div>
          <Link
            to="/"
            title="Keluar dari Portal"
            aria-label="Keluar dari Portal"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-transparent text-ink-muted transition-colors hover:border-critical-border hover:bg-critical-soft hover:text-critical"
          >
            <LogOut className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </header>
  );
}
