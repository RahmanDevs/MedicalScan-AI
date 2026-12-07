import { useEffect, useState } from 'react';
import {
  DEFAULT_ROLES,
  DEFAULT_STUDIES,
  DEFAULT_USERS,
  ROLE_META,
} from '../data/fallbackData';
import {
  fetchRoles,
  fetchStudies,
  fetchUsers,
  normalizeUser,
  postStudyAction,
  postUser,
} from '../services/api';
import { ClinicalContext } from './ClinicalContextObject';

export function ClinicalProvider({ children }) {
  const [activeRole, setActiveRole] = useState('doctor');
  const [roles, setRoles] = useState(DEFAULT_ROLES);
  const [studies, setStudies] = useState(DEFAULT_STUDIES);
  const [selectedStudyId, setSelectedStudyId] = useState(DEFAULT_STUDIES[0].id);
  const [users, setUsers] = useState(DEFAULT_USERS);
  const [dbStatus, setDbStatus] = useState('checking');
  const [toasts, setToasts] = useState([]);

  function dismissToast(toastId) {
    setToasts((prev) => prev.filter((item) => item.id !== toastId));
  }

  function pushToast({ title, message, tone = 'success' }) {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev.slice(-3), { id, title, message, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 4500);
  }

  useEffect(() => {
    let cancelled = false;

    async function loadInitialClinicalData() {
      try {
        const [remoteRoles, remoteStudies, remoteUsers] = await Promise.all([
          fetchRoles(),
          fetchStudies(),
          fetchUsers(),
        ]);

        if (cancelled) return;

        if (remoteRoles.length > 0) setRoles(remoteRoles);
        if (remoteStudies.length > 0) {
          setStudies(remoteStudies);
          setSelectedStudyId((prevId) =>
            remoteStudies.some((study) => study.id === prevId)
              ? prevId
              : remoteStudies[0].id
          );
        }
        if (remoteUsers.length > 0) setUsers(remoteUsers);
        setDbStatus('connected');
      } catch {
        if (cancelled) return;
        setDbStatus('offline');
      }
    }

    loadInitialClinicalData();

    return () => {
      cancelled = true;
    };
  }, []);

  const currentRole =
    roles.find((role) => role.code === activeRole) ||
    ROLE_META[activeRole] ||
    DEFAULT_ROLES[0];

  const selectedStudy =
    studies.find((study) => study.id === selectedStudyId) || studies[0] || null;

  function switchRole(nextRoleCode) {
    if (!ROLE_META[nextRoleCode]) return;
    setActiveRole(nextRoleCode);
  }

  function selectStudy(studyId) {
    setSelectedStudyId(studyId);
  }

  async function validateStudy(studyId, impressionText) {
    const target = studies.find((item) => item.id === studyId);
    if (!target) return false;

    setStudies((prev) =>
      prev.map((study) =>
        study.id === studyId
          ? {
              ...study,
              stateCode: 'verified',
              impressionTemplate: impressionText ?? study.impressionTemplate,
            }
          : study
      )
    );

    try {
      await postStudyAction(studyId, 'verified');
      pushToast({
        title: 'Ekspertise Disahkan',
        message: `Studi ${studyId} (${target.patientName}) telah divalidasi dan disinkronkan ke SIMRS.`,
        tone: 'success',
      });
      return true;
    } catch {
      pushToast({
        title: 'Ekspertise Disimpan Lokal',
        message: `Studi ${studyId} ditandai tervalidasi pada sesi lokal karena server SQLite3 tidak aktif.`,
        tone: 'info',
      });
      return true;
    }
  }

  async function addStaffUser(formPayload) {
    try {
      const created = await postUser(formPayload);
      setUsers((prev) => [...prev, created]);
      pushToast({
        title: 'Kredensial Staf Ditambahkan',
        message: `${created.name} (${created.employeeId}) berhasil disimpan ke database RBAC.`,
        tone: 'success',
      });
      return { ok: true, user: created };
    } catch (err) {
      if (dbStatus === 'offline') {
        const localUser = normalizeUser({
          id: Date.now(),
          name: formPayload.name,
          email: formPayload.email,
          role_code: formPayload.role_code,
          employee_id: formPayload.employee_id,
          workstation: formPayload.workstation,
        });
        setUsers((prev) => [...prev, localUser]);
        pushToast({
          title: 'Staf Ditambahkan (Mode Lokal)',
          message: `${localUser.name} ditambahkan pada sesi pratinjau.`,
          tone: 'info',
        });
        return { ok: true, user: localUser };
      }

      pushToast({
        title: 'Gagal Menambah Pengguna',
        message: err.message,
        tone: 'critical',
      });
      return { ok: false, error: err.message };
    }
  }

  const contextValue = {
    activeRole,
    currentRole,
    roles,
    studies,
    selectedStudy,
    selectedStudyId,
    users,
    dbStatus,
    toasts,
    switchRole,
    selectStudy,
    validateStudy,
    addStaffUser,
    pushToast,
    dismissToast,
  };

  return <ClinicalContext value={contextValue}>{children}</ClinicalContext>;
}
