import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { DashboardShell } from './components/layout/DashboardShell';
import { ClinicalProvider } from './context/ClinicalProvider';
import { AdminGovernancePage } from './pages/AdminGovernancePage';
import { DashboardPage } from './pages/DashboardPage';
import { DoctorViewerPage } from './pages/DoctorViewerPage';
import { LoginPage } from './pages/LoginPage';
import { OperatorMlopsPage } from './pages/OperatorMlopsPage';

function App() {
  return (
    <ClinicalProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LoginPage />} />
          <Route element={<DashboardShell />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/doctor" element={<DoctorViewerPage />} />
            <Route path="/doctor/:studyId" element={<DoctorViewerPage />} />
            <Route path="/admin" element={<AdminGovernancePage />} />
            <Route path="/operator" element={<OperatorMlopsPage />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </ClinicalProvider>
  );
}

export default App;
