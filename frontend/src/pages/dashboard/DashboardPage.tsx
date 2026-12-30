import { useAuth } from '../../contexts/AuthContext';
import { User, Building2, FolderKanban, ShoppingCart } from 'lucide-react';
import { Link } from 'react-router-dom';

export function DashboardPage() {
  const { user } = useAuth();

  return (
    <div className="min-h-full bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Dashboard</h1>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-8">
        {/* Bienvenida */}
        <div className="bg-white rounded-lg shadow-sm p-4 sm:p-6 mb-4 sm:mb-8">
          <div className="flex items-center gap-4">
            <div className="flex-shrink-0 w-12 h-12 rounded-full bg-primary-100 flex items-center justify-center">
              <User className="w-6 h-6 text-primary-600" />
            </div>
            <div className="min-w-0">
              <h2 className="break-words text-lg sm:text-xl font-bold text-gray-900">
                Bienvenido, {user?.firstName} {user?.lastName}!
              </h2>
              <p className="text-sm text-gray-600">Rol: {user?.role}</p>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 mb-4 sm:mb-8">
          <div className="bg-white rounded-lg shadow-sm p-4 sm:p-6">
            <h3 className="text-sm font-medium text-gray-600 mb-2">Proyectos Activos</h3>
            <p className="text-2xl sm:text-3xl font-bold text-gray-900">1</p>
            <Link to="/proyectos" className="text-sm text-primary-600 hover:text-primary-700 mt-2 inline-block">
              Ver proyectos →
            </Link>
          </div>
          <div className="bg-white rounded-lg shadow-sm p-4 sm:p-6">
            <h3 className="text-sm font-medium text-gray-600 mb-2">Empresas</h3>
            <p className="text-2xl sm:text-3xl font-bold text-gray-900">1</p>
            <Link to="/empresas" className="text-sm text-primary-600 hover:text-primary-700 mt-2 inline-block">
              Ver empresas →
            </Link>
          </div>
          <div className="bg-white rounded-lg shadow-sm p-4 sm:p-6">
            <h3 className="text-sm font-medium text-gray-600 mb-2">Ventas del Mes</h3>
            <p className="text-2xl sm:text-3xl font-bold text-gray-900">0</p>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-lg shadow-sm p-4 sm:p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Accesos Rapidos</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Link
              to="/empresas"
              className="flex items-center gap-3 p-4 border border-gray-200 rounded-lg hover:border-primary-500 hover:bg-primary-50 transition"
            >
              <Building2 className="w-8 h-8 text-primary-600" />
              <div>
                <p className="font-medium text-gray-900">Empresas</p>
                <p className="text-sm text-gray-600">Gestionar empresas</p>
              </div>
            </Link>

            <Link
              to="/proyectos"
              className="flex items-center gap-3 p-4 border border-gray-200 rounded-lg hover:border-primary-500 hover:bg-primary-50 transition"
            >
              <FolderKanban className="w-8 h-8 text-primary-600" />
              <div>
                <p className="font-medium text-gray-900">Proyectos</p>
                <p className="text-sm text-gray-600">Gestionar proyectos</p>
              </div>
            </Link>

            <div className="flex items-center gap-3 p-4 border border-gray-200 rounded-lg opacity-50 cursor-not-allowed">
              <ShoppingCart className="w-8 h-8 text-gray-400" />
              <div>
                <p className="font-medium text-gray-900">Ventas</p>
                <p className="text-sm text-gray-600">Proximamente...</p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}



