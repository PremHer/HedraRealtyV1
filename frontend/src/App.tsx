import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'sonner';
import { AuthProvider } from './contexts/AuthContext';
import { LoginPage } from './pages/auth/LoginPage';
import { DashboardPage } from './pages/dashboard/DashboardPage';
import { EmpresasPage } from './pages/empresas/EmpresasPage';
import { ProyectosPage } from './pages/proyectos/ProyectosPage';
import { ProyectoDetailPage } from './pages/proyectos/ProyectoDetailPage';
import { UsersPage } from './pages/users/UsersPage';
import { ClientesPage } from './pages/clientes/ClientesPage';
import { LotesPage } from './pages/lotes/LotesPage';
import { VentasPage } from './pages/ventas/VentasPage';
import { PromotoresPage } from './pages/promotores/PromotoresPage';
import { AuditLoginsPage } from './pages/audit/AuditLoginsPage';
import { WorkplacesPage } from './pages/workplaces/WorkplacesPage';
import { ProtectedRoute } from './components/common/ProtectedRoute';
import { MainLayout } from './components/layout/MainLayout';

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Toaster position="top-right" richColors />
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route
            element={
              <ProtectedRoute>
                <MainLayout />
              </ProtectedRoute>
            }
          >
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/auditoria-accesos" element={<AuditLoginsPage />} />
            <Route path="/sedes" element={<WorkplacesPage />} />
            <Route path="/empresas" element={<EmpresasPage />} />
            <Route path="/proyectos" element={<ProyectosPage />} />
            <Route path="/proyectos/:id" element={<ProyectoDetailPage />} />
            <Route path="/usuarios" element={<UsersPage />} />
            <Route path="/clientes" element={<ClientesPage />} />
            <Route path="/promotores" element={<PromotoresPage />} />
            <Route path="/lotes" element={<LotesPage />} />
            <Route path="/ventas" element={<VentasPage />} />
          </Route>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
