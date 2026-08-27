import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Building2,
  FolderKanban,
  Users,
  UserCog,
  ShoppingCart,
  DollarSign,
  TrendingUp,
  LogOut,
  Award,
  ShieldCheck,
  MapPin,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

export function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const isSuperAdminOrAdmin =
    user?.role === 'SUPER_ADMIN' || user?.role === 'ADMIN';

  const navItems = [
    { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    ...(isSuperAdminOrAdmin
      ? [
          { to: '/auditoria-accesos', icon: ShieldCheck, label: 'Control de Accesos' },
          { to: '/sedes', icon: MapPin, label: 'Sedes de Trabajo' },
        ]
      : []),
    { to: '/empresas', icon: Building2, label: 'Empresas' },
    { to: '/proyectos', icon: FolderKanban, label: 'Proyectos' },
    { to: '/usuarios', icon: UserCog, label: 'Usuarios' },
    { to: '/clientes', icon: Users, label: 'Clientes' },
    { to: '/promotores', icon: Award, label: 'Promotores' },
    { to: '/ventas', icon: ShoppingCart, label: 'Ventas' },
    { to: '/cobranza', icon: DollarSign, label: 'Cobranza' },
    { to: '/reportes', icon: TrendingUp, label: 'Reportes' },
  ];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="w-64 bg-gray-900 text-white flex flex-col h-screen select-none">
      {/* Logo */}
      <div className="p-6 border-b border-gray-800 flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-primary-600 flex items-center justify-center font-bold text-lg text-white shadow-md shadow-primary-600/30">
          H
        </div>
        <div>
          <h1 className="text-lg font-bold leading-none">Hedra Realty</h1>
          <p className="text-xs text-gray-400 mt-1">Control Inmobiliario</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition ${
                isActive
                  ? 'bg-primary-600 text-white shadow-sm shadow-primary-600/30'
                  : 'text-gray-300 hover:bg-gray-800 hover:text-white'
              }`
            }
          >
            <item.icon className="w-5 h-5 flex-shrink-0" />
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      {/* User Info */}
      <div className="p-4 border-t border-gray-800 bg-gray-900/50">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-9 h-9 rounded-full bg-primary-700/80 text-white flex items-center justify-center text-xs font-bold border border-primary-500/30">
            {user?.firstName?.[0]}
            {user?.lastName?.[0]}
          </div>
          <div className="overflow-hidden">
            <p className="text-xs font-semibold text-white truncate">
              {user?.firstName} {user?.lastName}
            </p>
            <p className="text-[11px] text-gray-400 truncate">{user?.role}</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 bg-gray-800 hover:bg-red-600/20 hover:text-red-300 text-gray-300 rounded-xl transition text-xs font-medium border border-gray-700 hover:border-red-500/30"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Cerrar Sesión</span>
        </button>
      </div>
    </div>
  );
}
