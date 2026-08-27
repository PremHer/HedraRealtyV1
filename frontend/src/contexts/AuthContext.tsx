import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react';
import { authService } from '../services/authService';
import { toast } from 'sonner';
import type { User, LoginRequest, RegisterRequest } from '../types';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (data: LoginRequest) => Promise<any>;
  register: (data: RegisterRequest) => Promise<void>;
  logout: () => void;
  hasPermission: (resource: string, action: string) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Constantes de control de sesión
const SESSION_MAX_DURATION_MS = 10 * 60 * 60 * 1000; // 10 horas (jornada laboral)
const IDLE_TIMEOUT_MS = 60 * 60 * 1000; // 60 minutos de inactividad

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const logout = useCallback(() => {
    authService.logout();
    localStorage.removeItem('sessionStartTime');
    localStorage.removeItem('lastActivityTime');
    setUser(null);
  }, []);

  // Verificar si la sesión expiró por tiempo máximo o inactividad
  const isSessionExpired = useCallback(() => {
    const sessionStart = localStorage.getItem('sessionStartTime');
    const lastActivity = localStorage.getItem('lastActivityTime');

    if (!sessionStart || !lastActivity) {
      return true;
    }

    const now = Date.now();
    const sessionAge = now - parseInt(sessionStart, 10);
    const idleAge = now - parseInt(lastActivity, 10);

    // Verificar si pasó el tiempo máximo de jornada (10h) o si es otro día calendario
    const startDate = new Date(parseInt(sessionStart, 10)).toDateString();
    const todayDate = new Date().toDateString();

    if (startDate !== todayDate || sessionAge > SESSION_MAX_DURATION_MS) {
      return true;
    }

    // Verificar inactividad
    if (idleAge > IDLE_TIMEOUT_MS) {
      return true;
    }

    return false;
  }, []);

  // Carga inicial y validación de sesión
  useEffect(() => {
    const loadUser = async () => {
      const token = localStorage.getItem('accessToken');

      if (token) {
        if (isSessionExpired()) {
          toast.info('Tu sesión ha expirado por inicio de nueva jornada o inactividad. Por favor ingresa nuevamente.');
          logout();
          setIsLoading(false);
          return;
        }

        try {
          const userData = await authService.getProfile();
          setUser(userData);
          localStorage.setItem('lastActivityTime', Date.now().toString());
        } catch (error) {
          console.error('Error cargando usuario:', error);
          logout();
        }
      }

      setIsLoading(false);
    };

    loadUser();
  }, [isSessionExpired, logout]);

  // Listener para registrar actividad del usuario y renovar lastActivityTime
  useEffect(() => {
    if (!user) return;

    let lastRecorded = Date.now();

    const handleUserActivity = () => {
      const now = Date.now();
      // Throttle: actualizar cada 30 segundos como máximo
      if (now - lastRecorded > 30000) {
        lastRecorded = now;
        localStorage.setItem('lastActivityTime', now.toString());
      }
    };

    const events = ['mousedown', 'keydown', 'scroll', 'touchstart'];
    events.forEach((event) => window.addEventListener(event, handleUserActivity, { passive: true }));

    // Verificador periódico de inactividad cada 2 minutos
    const interval = setInterval(() => {
      if (isSessionExpired()) {
        toast.warning('Sesión cerrada por inactividad');
        logout();
      }
    }, 120000);

    return () => {
      events.forEach((event) => window.removeEventListener(event, handleUserActivity));
      clearInterval(interval);
    };
  }, [user, isSessionExpired, logout]);

  const login = async (data: LoginRequest) => {
    const response = await authService.login(data);
    localStorage.setItem('accessToken', response.accessToken);
    localStorage.setItem('refreshToken', response.refreshToken);
    localStorage.setItem('sessionStartTime', Date.now().toString());
    localStorage.setItem('lastActivityTime', Date.now().toString());
    setUser(response.user);
    return response;
  };

  const register = async (data: RegisterRequest) => {
    const response = await authService.register(data);
    localStorage.setItem('accessToken', response.accessToken);
    localStorage.setItem('refreshToken', response.refreshToken);
    localStorage.setItem('sessionStartTime', Date.now().toString());
    localStorage.setItem('lastActivityTime', Date.now().toString());
    setUser(response.user);
  };

  const hasPermission = (resource: string, action: string) => {
    if (!user) return false;

    if (user.role === 'SUPER_ADMIN' || user.role === 'ADMIN') {
      return true;
    }

    switch (user.role) {
      case 'GERENTE':
      case 'REPRESENTANTE_LEGAL':
        return true;
      case 'VENDEDOR':
      case 'PROMOTOR':
        if (resource === 'clientes' || resource === 'ventas' || resource === 'lotes') {
          return ['create', 'read', 'update'].includes(action);
        }
        break;
      default:
        break;
    }

    return false;
  };

  const value = {
    user,
    isLoading,
    isAuthenticated: !!user,
    login,
    register,
    logout,
    hasPermission,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
