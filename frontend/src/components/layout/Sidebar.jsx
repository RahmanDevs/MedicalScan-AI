import {
  Activity,
  ClipboardList,
  Cpu,
  DatabaseZap,
  FileCheck2,
  HardDrive,
  Lock,
  ScanEye,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import { useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useClinical } from '../../context/ClinicalContextObject';
import { ROLE_META } from '../../data/fallbackData';
import { scrollToAnchor } from '../../hooks/useLenis';

const NAV_GROUPS = [
  {
    title: 'Pelayanan Klinis (Dokter)',
    ownerRole: 'doctor',
    items: [
      {
        menuId: 'menu-worklist',
        label: 'Worklist Pemeriksaan',
        to: '/dashboard',
        path: '/dashboard',
        hash: '',
        Icon: ClipboardList,
        showPendingBadge: true,
      },
      {
        menuId: 'menu-viewer',
        label: 'DICOM AI Viewer',
        to: '/doctor',
        path: '/doctor',
        hash: '',
        Icon: ScanEye,
      },
      {
        menuId: 'menu-reports',
        label: 'Lembar Ekspertise',
        to: '/doctor#validation',
        path: '/doctor',
        hash: '#validation',
        Icon: FileCheck2,
      },
    ],
  },
  {
    title: 'Tata Kelola & PACS (Admin)',
    ownerRole: 'admin',
    items: [
      {
        menuId: 'menu-pacs',
        label: 'Gateway DICOM / PACS',
        to: '/admin',
        path: '/admin',
        hash: '',
        Icon: HardDrive,
      },
      {
        menuId: 'menu-users',
        label: 'Hak Akses & Kredensial',
        to: '/admin#users-section',
        path: '/admin',
        hash: '#users-section',
        Icon: Users,
      },
      {
        menuId: 'menu-audit',
        label: 'Audit Trail UU PDP',
        to: '/admin#audit-section',
        path: '/admin',
        hash: '#audit-section',
        Icon: ShieldCheck,
      },
    ],
  },
  {
    title: 'Operasional Model AI (Operator)',
    ownerRole: 'operator',
    items: [
      {
        menuId: 'menu-models',
        label: 'Telemetri Server & GPU',
        to: '/operator',
        path: '/operator',
        hash: '',
        Icon: Cpu,
      },
      {
        menuId: 'menu-pipeline',
        label: 'Antrean Active Learning',
        to: '/operator#pipeline-section',
        path: '/operator',
        hash: '#pipeline-section',
        Icon: DatabaseZap,
      },
      {
        menuId: 'menu-logs',
        label: 'Evaluasi Drift Model',
        to: '/operator#drift-section',
        path: '/operator',
        hash: '#drift-section',
        Icon: Activity,
      },
    ],
  },
];

function SidebarContent({ onClose }) {
  const { activeRole, currentRole, studies, switchRole, pushToast } = useClinical();
  const location = useLocation();
  const navigate = useNavigate();

  const pendingReviewCount = studies.filter((s) => s.stateCode === 'review').length;

  function isItemActive(item) {
    const onDoctorRoute =
      location.pathname === '/doctor' || location.pathname.startsWith('/doctor/');
    const pathMatch = item.path === '/doctor' ? onDoctorRoute : location.pathname === item.path;

    if (!pathMatch) return false;
    if (item.hash) return location.hash === item.hash;
    return !location.hash;
  }

  function handleNavClick(event, item, ownerRole) {
    const isAllowed = currentRole.allowedMenus.includes(item.menuId);

    if (!isAllowed) {
      switchRole(ownerRole);
      pushToast({
        title: `Beralih ke Peran ${ROLE_META[ownerRole].name}`,
        message: `Membuka modul ${item.label} sesuai kewenangan akses.`,
        tone: 'info',
      });
    }

    const onSamePath =
      item.path === '/doctor'
        ? location.pathname === '/doctor' || location.pathname.startsWith('/doctor/')
        : location.pathname === item.path;

    if (onSamePath && item.hash) {
      event.preventDefault();
      navigate(item.to);
      window.setTimeout(() => scrollToAnchor(item.hash), 30);
    }

    if (onClose) onClose();
  }

  return (
    <div className="flex h-full flex-col justify-between bg-surface">
      <div className="overflow-y-auto px-3 py-4">
        {/* Pengalih Peran Mobile */}
        <div className="mb-4 rounded-xl border border-line bg-subtle p-2 md:hidden">
          <p className="mb-1.5 px-1 text-[11px] font-bold tracking-wider text-ink-muted uppercase">
            Peran Aktif
          </p>
          <div className="grid grid-cols-3 gap-1">
            {['doctor', 'admin', 'operator'].map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => switchRole(code)}
                className={`rounded-lg px-2 py-1.5 text-xs font-semibold transition-colors ${
                  activeRole === code
                    ? 'bg-clinical-soft text-clinical-ink border border-clinical-border'
                    : 'text-ink-secondary hover:bg-surface'
                }`}
              >
                {ROLE_META[code].shortLabel}
              </button>
            ))}
          </div>
        </div>

        {NAV_GROUPS.map((group) => (
          <div key={group.title} className="mb-5 last:mb-0">
            <div className="mb-1.5 px-2.5 text-[11px] font-bold tracking-wider text-ink-muted uppercase">
              {group.title}
            </div>
            <ul className="space-y-1">
              {group.items.map((item) => {
                const active = isItemActive(item);
                const allowed = currentRole.allowedMenus.includes(item.menuId);
                const Icon = item.Icon;

                return (
                  <li key={item.to}>
                    <Link
                      to={item.to}
                      onClick={(event) => handleNavClick(event, item, group.ownerRole)}
                      title={
                        allowed
                          ? item.label
                          : `${item.label} (khusus peran ${ROLE_META[group.ownerRole].shortLabel})`
                      }
                      className={`flex items-center justify-between rounded-xl border px-3 py-2 text-[13px] font-semibold no-underline transition-colors ${
                        active
                          ? 'border-clinical-border bg-clinical-soft text-clinical-ink'
                          : allowed
                            ? 'border-transparent text-ink-secondary hover:bg-subtle hover:text-ink'
                            : 'border-transparent text-ink-muted opacity-65 hover:bg-subtle/60 hover:opacity-100'
                      }`}
                    >
                      <span className="flex items-center gap-2.5 truncate">
                        <Icon
                          className={`h-4 w-4 shrink-0 ${
                            active
                              ? 'text-clinical'
                              : allowed
                                ? 'text-ink-muted'
                                : 'text-ink-muted/70'
                          }`}
                        />
                        <span className="truncate">{item.label}</span>
                      </span>

                      {item.showPendingBadge && pendingReviewCount > 0 ? (
                        <span className="tabular-nums rounded-full border border-critical-border bg-critical-soft px-2 py-0.5 font-mono text-[11px] font-semibold text-critical-ink">
                          {pendingReviewCount}
                        </span>
                      ) : !allowed ? (
                        <Lock className="h-3.5 w-3.5 shrink-0 text-ink-muted/70" />
                      ) : null}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>

      {/* Ringkasan Kinerja Sistem Radiologi */}
      <div className="border-t border-line bg-canvas/60 px-4 py-3 text-xs">
        <div className="mb-1.5 flex items-center justify-between">
          <span className="text-ink-muted">Latensi Inferensi</span>
          <span className="tabular-nums font-mono font-semibold text-clinical-ink">
            184 ms
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-ink-muted">Kapasitas PACS</span>
          <span className="tabular-nums font-mono font-semibold text-ink">
            4,2 TB / 10 TB
          </span>
        </div>
      </div>
    </div>
  );
}

export function Sidebar({ mobileOpen, onCloseMobile }) {
  useEffect(() => {
    if (!mobileOpen) return undefined;
    function handleKeyDown(event) {
      if (event.key === 'Escape') onCloseMobile();
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileOpen, onCloseMobile]);

  return (
    <>
      {/* Sidebar Desktop */}
      <aside className="hidden w-64 shrink-0 border-r border-line bg-surface lg:block xl:w-[272px]">
        <div className="sticky top-[70px] h-[calc(100vh-70px)]">
          <SidebarContent />
        </div>
      </aside>

      {/* Drawer Mobile / Tablet */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <button
            type="button"
            aria-label="Tutup latar menu"
            onClick={onCloseMobile}
            className="fixed inset-0 bg-ink/25 backdrop-blur-[1px]"
          />
          <aside className="relative z-10 flex h-full w-72 max-w-[85vw] flex-col border-r border-line bg-surface shadow-xl">
            <div className="flex h-[70px] items-center justify-between border-b border-line px-4">
              <span className="text-sm font-bold text-ink">Navigasi Instalasi</span>
              <button
                type="button"
                onClick={onCloseMobile}
                aria-label="Tutup menu"
                className="rounded-lg p-1.5 text-ink-muted hover:bg-subtle hover:text-ink"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="min-h-0 flex-1">
              <SidebarContent onClose={onCloseMobile} />
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
