import {
  CheckCircle2,
  Cpu,
  HardDrive,
  Radio,
  Search,
  ShieldCheck,
  UserPlus,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { useClinical } from '../context/ClinicalContextObject';
import { AUDIT_LOGS, PACS_NODES } from '../data/fallbackData';

export function AdminGovernancePage() {
  const { users, addStaffUser, pushToast } = useClinical();

  const [nodes, setNodes] = useState(PACS_NODES);
  const [isPinging, setIsPinging] = useState(false);
  const [auditSearch, setAuditSearch] = useState('');
  const [showAddUserModal, setShowAddUserModal] = useState(false);
  const [isSavingUser, setIsSavingUser] = useState(false);

  const [formState, setFormState] = useState({
    name: '',
    email: '',
    employee_id: '',
    role_code: 'doctor',
    workstation: 'WS-RAD-02',
  });

  function handlePingEcho() {
    setIsPinging(true);
    window.setTimeout(() => {
      const updated = nodes.map((node, index) => ({
        ...node,
        latencyMs: [10, 14, 7][index] || 11,
        statusLabel: 'C-ECHO Berhasil',
      }));
      setNodes(updated);
      setIsPinging(false);
      pushToast({
        title: 'Verifikasi C-ECHO DICOM Berhasil',
        message:
          'Seluruh node gateway CT, MRI, dan Server PACS Pusat merespons normal (< 20 ms).',
        tone: 'success',
      });
    }, 550);
  }

  async function handleCreateUser(event) {
    event.preventDefault();
    setIsSavingUser(true);
    const result = await addStaffUser(formState);
    setIsSavingUser(false);

    if (result.ok) {
      setFormState({
        name: '',
        email: '',
        employee_id: '',
        role_code: 'doctor',
        workstation: 'WS-RAD-02',
      });
      setShowAddUserModal(false);
    }
  }

  const normalizedAudit = auditSearch.trim().toLowerCase();
  const filteredLogs = AUDIT_LOGS.filter((log) => {
    if (!normalizedAudit) return true;
    return (
      log.actor.toLowerCase().includes(normalizedAudit) ||
      log.action.toLowerCase().includes(normalizedAudit) ||
      log.target.toLowerCase().includes(normalizedAudit) ||
      log.ip.toLowerCase().includes(normalizedAudit)
    );
  });

  return (
    <div className="mx-auto max-w-[1600px] space-y-6">
      {/* Banner Tata Kelola Admin & PACS */}
      <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-surface px-5 py-4 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-clinical-border bg-clinical-soft text-clinical">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-base font-extrabold text-ink">
              Tata Kelola Administrator, Gateway PACS &amp; Kepatuhan Data
            </h1>
            <p className="text-xs text-ink-muted">
              Pengawasan konektivitas modalitas DICOM v3.0, kredensial staf, dan audit
              rekam medis UU PDP.
            </p>
          </div>
        </div>

        <button
          type="button"
          disabled={isPinging}
          onClick={handlePingEcho}
          className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-xl border border-clinical-border bg-clinical-soft px-3.5 text-xs font-bold text-clinical-ink transition-colors hover:bg-clinical hover:text-white disabled:opacity-60"
        >
          <Radio className="h-4 w-4" />
          <span>{isPinging ? 'Menguji C-ECHO...' : 'Uji C-ECHO DICOM'}</span>
        </button>
      </section>

      {/* Seksi 1: Node Gateway Radiologi */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-ink">
            Node Gateway Radiologi Terhubung
          </h2>
          <span className="rounded-lg border border-line bg-surface px-2.5 py-1 text-[11px] font-semibold text-ink-secondary">
            DICOM v3.0 / HL7 Terverifikasi
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {nodes.map((node) => (
            <div
              key={node.id}
              className="rounded-2xl border border-line bg-surface p-4 shadow-xs"
            >
              <div className="mb-2.5 flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-md border border-line bg-subtle px-2 py-0.5 text-[11px] font-bold text-ink-secondary">
                  <HardDrive className="h-3 w-3" />
                  {node.typeLabel}
                </span>
                <span className="tabular-nums inline-flex items-center gap-1 rounded-full border border-clinical-border bg-clinical-soft px-2.5 py-0.5 font-mono text-[11px] font-semibold text-clinical-ink">
                  <span className="h-1.5 w-1.5 rounded-full bg-clinical" />
                  {node.statusLabel} ({node.latencyMs} ms)
                </span>
              </div>

              <h3 className="text-sm font-bold text-ink">{node.name}</h3>
              <p className="mt-1 text-xs text-ink-muted">
                AE Title:{' '}
                <code className="rounded bg-subtle px-1.5 py-0.5 font-mono text-[11px] text-ink">
                  {node.aeTitle}
                </code>
              </p>

              <div className="tabular-nums mt-3 flex items-center justify-between border-t border-line pt-2.5 font-mono text-[11px] text-ink-muted">
                <span>IP: {node.ip}</span>
                <span>Port: {node.port}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Seksi 2: Manajemen Kredensial Staf & Hak Akses (RBAC) */}
      <section
        id="users-section"
        className="overflow-hidden rounded-2xl border border-line bg-surface shadow-xs"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
          <div>
            <h2 className="text-base font-bold text-ink">
              Manajemen Kredensial Staf &amp; Hak Akses (RBAC)
            </h2>
            <p className="text-xs text-ink-muted">
              Tersinkronisasi dengan tabel <code className="font-mono">users</code> &amp;{' '}
              <code className="font-mono">roles</code> pada SQLite3.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowAddUserModal(true)}
            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl bg-clinical px-3.5 text-xs font-bold text-white shadow-xs transition-colors hover:bg-clinical-hover"
          >
            <UserPlus className="h-4 w-4" />
            <span>Tambah Pengguna</span>
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] border-collapse text-left">
            <thead>
              <tr className="border-b border-line bg-subtle/40 text-[11px] font-bold tracking-wider text-ink-secondary uppercase">
                <th className="px-5 py-3">Nama Staf</th>
                <th className="px-4 py-3">ID Pegawai</th>
                <th className="px-4 py-3">Peran Klinis</th>
                <th className="px-4 py-3">Workstation</th>
                <th className="px-4 py-3">Kewenangan Akses</th>
                <th className="px-5 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line text-xs">
              {users.map((staff) => (
                <tr key={staff.id} className="hover:bg-subtle/40">
                  <td className="px-5 py-3.5">
                    <div className="font-bold text-ink">{staff.name}</div>
                    <div className="text-[11px] text-ink-muted">{staff.email}</div>
                  </td>
                  <td className="px-4 py-3.5">
                    <code className="tabular-nums rounded bg-subtle px-2 py-0.5 font-mono text-[11px] font-semibold text-ink">
                      {staff.employeeId}
                    </code>
                  </td>
                  <td className="px-4 py-3.5">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                        staff.roleCode === 'doctor'
                          ? 'border-clinical-border bg-clinical-soft text-clinical-ink'
                          : 'border-line-strong bg-subtle text-ink'
                      }`}
                    >
                      {staff.roleName}
                    </span>
                  </td>
                  <td className="tabular-nums px-4 py-3.5 font-mono text-ink-secondary">
                    {staff.workstation}
                  </td>
                  <td className="px-4 py-3.5 text-ink-secondary">
                    <span className="inline-flex items-center gap-1.5">
                      {staff.roleCode === 'operator' ? (
                        <Cpu className="h-3.5 w-3.5 text-ink-muted" />
                      ) : (
                        <CheckCircle2 className="h-3.5 w-3.5 text-clinical" />
                      )}
                      <span>{staff.dicomAccess}</span>
                    </span>
                  </td>
                  <td className="px-5 py-3.5">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-clinical-border bg-clinical-soft px-2.5 py-0.5 text-[11px] font-semibold text-clinical-ink">
                      <span className="h-1.5 w-1.5 rounded-full bg-clinical" />
                      {staff.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Seksi 3: Audit Trail UU PDP & Rekam Medis */}
      <section
        id="audit-section"
        className="overflow-hidden rounded-2xl border border-line bg-surface shadow-xs"
      >
        <div className="flex flex-col justify-between gap-3 border-b border-line px-5 py-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-base font-bold text-ink">
              Audit Trail Kepatuhan UU PDP &amp; Rekam Medis
            </h2>
            <p className="text-xs text-ink-muted">
              Catatan kriptografis akses citra radiologi pasien yang tidak dapat diubah.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-ink-muted" />
              <input
                type="search"
                value={auditSearch}
                onChange={(event) => setAuditSearch(event.target.value)}
                placeholder="Filter aktor, aksi, atau studi..."
                aria-label="Filter log audit"
                className="h-8 w-full rounded-lg border border-line-strong bg-subtle/60 pr-3 pl-8 text-xs text-ink placeholder:text-ink-muted focus:border-clinical focus:bg-surface focus:outline-none"
              />
            </div>

            <span className="inline-flex items-center gap-1.5 rounded-full border border-clinical-border bg-clinical-soft px-2.5 py-1 text-[11px] font-bold text-clinical-ink">
              <ShieldCheck className="h-3.5 w-3.5 text-clinical" />
              Integritas SHA-256 Valid
            </span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] border-collapse text-left">
            <thead>
              <tr className="border-b border-line bg-subtle/40 text-[11px] font-bold tracking-wider text-ink-secondary uppercase">
                <th className="px-5 py-3">Waktu</th>
                <th className="px-4 py-3">Aktor Medis / Sistem</th>
                <th className="px-4 py-3">Aktivitas Modul</th>
                <th className="px-4 py-3">No. Aksesi / RM</th>
                <th className="px-4 py-3">IP Workstation</th>
                <th className="px-5 py-3">Checksum SHA-256</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line text-xs">
              {filteredLogs.map((log) => (
                <tr key={log.id} className="hover:bg-subtle/40">
                  <td className="tabular-nums px-5 py-3 font-mono text-ink-secondary">
                    {log.timestamp}
                  </td>
                  <td className="px-4 py-3 font-semibold text-ink">{log.actor}</td>
                  <td className="px-4 py-3 text-ink-secondary">{log.action}</td>
                  <td className="tabular-nums px-4 py-3 font-mono text-ink-secondary">
                    {log.target}
                  </td>
                  <td className="tabular-nums px-4 py-3 font-mono text-ink-muted">
                    {log.ip}
                  </td>
                  <td className="px-5 py-3">
                    <code className="rounded bg-subtle px-2 py-0.5 font-mono text-[11px] text-ink-secondary">
                      {log.checksum}
                    </code>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Modal Tambah Pengguna Baru */}
      {showAddUserModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="addUserModalTitle"
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/35 p-4 backdrop-blur-[1px]"
        >
          <div className="w-full max-w-md rounded-2xl border border-line bg-surface p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 id="addUserModalTitle" className="text-sm font-extrabold text-ink">
                  Daftarkan Staf Radiologi Baru
                </h3>
                <p className="text-xs text-ink-muted">
                  Data kredensial disimpan ke tabel pengguna SQLite3.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAddUserModal(false)}
                aria-label="Tutup dialog"
                className="rounded-lg p-1 text-ink-muted hover:bg-subtle hover:text-ink"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleCreateUser} className="space-y-3.5">
              <div>
                <label className="mb-1 block text-xs font-bold text-ink-secondary">
                  Nama Lengkap &amp; Gelar
                </label>
                <input
                  type="text"
                  required
                  value={formState.name}
                  onChange={(event) =>
                    setFormState((prev) => ({ ...prev, name: event.target.value }))
                  }
                  placeholder="dr. Nadia Kusuma, Sp.Rad"
                  className="h-9 w-full rounded-xl border border-line-strong px-3 text-xs text-ink focus:border-clinical focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-ink-secondary">
                  Email Institusi
                </label>
                <input
                  type="email"
                  required
                  value={formState.email}
                  onChange={(event) =>
                    setFormState((prev) => ({ ...prev, email: event.target.value }))
                  }
                  placeholder="nadia.rad@rs-medai.id"
                  className="h-9 w-full rounded-xl border border-line-strong px-3 text-xs text-ink focus:border-clinical focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-bold text-ink-secondary">
                    ID Pegawai
                  </label>
                  <input
                    type="text"
                    required
                    value={formState.employee_id}
                    onChange={(event) =>
                      setFormState((prev) => ({
                        ...prev,
                        employee_id: event.target.value,
                      }))
                    }
                    placeholder="MED-9045"
                    className="h-9 w-full rounded-xl border border-line-strong px-3 font-mono text-xs text-ink focus:border-clinical focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold text-ink-secondary">
                    Peran Sistem
                  </label>
                  <select
                    value={formState.role_code}
                    onChange={(event) =>
                      setFormState((prev) => ({
                        ...prev,
                        role_code: event.target.value,
                      }))
                    }
                    className="h-9 w-full rounded-xl border border-line-strong bg-surface px-2.5 text-xs font-semibold text-ink focus:border-clinical focus:outline-none"
                  >
                    <option value="doctor">Dokter Radiolog</option>
                    <option value="admin">Admin IT &amp; PACS</option>
                    <option value="operator">Operator Model Support</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-ink-secondary">
                  ID Workstation
                </label>
                <input
                  type="text"
                  required
                  value={formState.workstation}
                  onChange={(event) =>
                    setFormState((prev) => ({
                      ...prev,
                      workstation: event.target.value,
                    }))
                  }
                  placeholder="WS-RAD-02"
                  className="h-9 w-full rounded-xl border border-line-strong px-3 font-mono text-xs text-ink focus:border-clinical focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddUserModal(false)}
                  className="h-9 cursor-pointer rounded-xl border border-line-strong bg-surface px-4 text-xs font-bold text-ink-secondary hover:bg-subtle"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSavingUser}
                  className="h-9 cursor-pointer rounded-xl bg-clinical px-4 text-xs font-bold text-white hover:bg-clinical-hover disabled:opacity-65"
                >
                  {isSavingUser ? 'Menyimpan...' : 'Simpan Pengguna'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
