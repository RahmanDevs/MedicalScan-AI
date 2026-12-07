import { DEFAULT_STUDIES, ROLE_META } from '../data/fallbackData';

const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');
const STUDY_SUPPLEMENT_MAP = new Map(DEFAULT_STUDIES.map((study) => [study.id, study]));

function apiUrl(path) {
  return `${API_BASE}${path}`;
}

export function normalizeRole(rawRole) {
  const base = ROLE_META[rawRole.code] || ROLE_META.doctor;
  return {
    ...base,
    code: rawRole.code || base.code,
    name: rawRole.name || base.name,
    department: rawRole.department || base.department,
    defaultUserName: rawRole.default_user_name || base.defaultUserName,
    summary: rawRole.summary || base.summary,
    allowedMenus: Array.isArray(rawRole.allowedMenus)
      ? rawRole.allowedMenus
      : base.allowedMenus,
  };
}

export function normalizeStudy(rawStudy) {
  const supplement = STUDY_SUPPLEMENT_MAP.get(rawStudy.id) || {};
  return {
    id: rawStudy.id,
    patientName: rawStudy.patient_name || supplement.patientName || 'Pasien Radiologi',
    patientAge: rawStudy.patient_age ?? supplement.patientAge ?? 0,
    mrn: rawStudy.medical_record_no || supplement.mrn || '-',
    modality: rawStudy.modality || supplement.modality || 'CT-Scan',
    aiFinding: rawStudy.ai_finding || supplement.aiFinding || 'Temuan dalam evaluasi',
    confidencePct: Number(rawStudy.confidence_pct ?? supplement.confidencePct ?? 0),
    stateCode: rawStudy.state_code || supplement.stateCode || 'ingestion',
    createdTime: rawStudy.created_time || supplement.createdTime || '-',
    doctorName: rawStudy.doctor_name || supplement.doctorName || 'dr. Farhan Malik, Sp.Rad',
    priority:
      supplement.priority ||
      (rawStudy.state_code === 'review' ? 'high' : 'normal'),
    scanner: supplement.scanner || 'Unit Modalitas RSUD',
    sliceCount: supplement.sliceCount || 120,
    targetSlice: supplement.targetSlice || 42,
    thickness: supplement.thickness || '1,25 mm',
    classification: supplement.classification || rawStudy.ai_finding || 'Temuan Radiologi AI',
    anatomicalSite: supplement.anatomicalSite || 'Regio Pemeriksaan Terkait',
    lesionDiameter: supplement.lesionDiameter || '-',
    impressionTemplate:
      supplement.impressionTemplate ||
      `Hasil evaluasi awal AI: ${rawStudy.ai_finding || '-'}. Diperlukan konfirmasi dokter spesialis radiologi.`,
  };
}

const ACCESS_BY_ROLE = {
  doctor: 'Lihat Citra, Koreksi ROI, Tanda Tangan DPJP',
  admin: 'Konfigurasi Gateway PACS & Audit Trail',
  operator: 'Dataset Teranonimisasi & Telemetri GPU',
};

export function normalizeUser(rawUser) {
  const roleCode = rawUser.role_code || rawUser.roleCode || 'doctor';
  const roleFallback = ROLE_META[roleCode] || ROLE_META.doctor;
  return {
    id: rawUser.id,
    name: rawUser.name,
    email: rawUser.email,
    roleCode,
    roleName: rawUser.role_name || rawUser.roleName || roleFallback.name,
    employeeId: rawUser.employee_id || rawUser.employeeId,
    workstation: rawUser.workstation || 'WS-RAD-01',
    dicomAccess: rawUser.dicomAccess || ACCESS_BY_ROLE[roleCode] || ACCESS_BY_ROLE.doctor,
    status: 'Aktif',
  };
}

async function requestJson(path, options) {
  const response = await fetch(apiUrl(path), options);
  const payload = await response.json().catch(() => ({}));
  if (!response.ok || payload.success === false) {
    throw new Error(payload.error || `Permintaan gagal (${response.status})`);
  }
  return payload;
}

export async function fetchHealth() {
  return requestJson('/api/health');
}

export async function fetchRoles() {
  const payload = await requestJson('/api/roles');
  return (payload.data || []).map(normalizeRole);
}

export async function fetchStudies() {
  const payload = await requestJson('/api/studies');
  return (payload.data || []).map(normalizeStudy);
}

export async function postStudyAction(studyId, nextState) {
  return requestJson('/api/studies/action', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ studyId, nextState }),
  });
}

export async function fetchUsers() {
  const payload = await requestJson('/api/users');
  return (payload.data || []).map(normalizeUser);
}

export async function postUser(userInput) {
  const payload = await requestJson('/api/users', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(userInput),
  });
  return normalizeUser(payload.data);
}

export async function fetchVisionHealth() {
  const payload = await requestJson('/api/vision/health');
  return payload.data;
}

export async function postVisionInfer(file, modality = 'CT-Thorax') {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('modality', modality);

  const payload = await requestJson('/api/vision/infer', {
    method: 'POST',
    body: formData,
  });
  return payload.data;
}

export async function postVisionEmbed(
  file,
  modality = 'CT-Thorax',
  includeVector = false
) {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('modality', modality);
  formData.append('include_vector', String(includeVector));

  const payload = await requestJson('/api/vision/embed', {
    method: 'POST',
    body: formData,
  });
  return payload.data;
}
