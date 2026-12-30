import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { toast } from 'sonner';
import { LogIn, MapPin, ShieldCheck } from 'lucide-react';

export function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [locationStatus, setLocationStatus] = useState<string | null>(null);

  /**
   * Obtiene la posición GPS del navegador con un timeout corto para no demorar el login
   */
  const getBrowserCoordinates = (): Promise<{ latitude?: number; longitude?: number; accuracy?: number }> => {
    return new Promise((resolve) => {
      if (!('geolocation' in navigator)) {
        return resolve({});
      }

      setLocationStatus('Verificando ubicación...');

      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setLocationStatus(null);
          resolve({
            latitude: pos.coords.latitude,
            longitude: pos.coords.longitude,
            accuracy: pos.coords.accuracy,
          });
        },
        (err) => {
          console.warn('Geolocalización denegada o no disponible:', err.message);
          setLocationStatus(null);
          resolve({}); // Continúa transparente por IP
        },
        {
          enableHighAccuracy: true,
          timeout: 2500, // Máximo 2.5s de espera
          maximumAge: 60000,
        }
      );
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      // 1. Capturar coordenadas GPS si están disponibles
      const coords = await getBrowserCoordinates();

      // 2. Enviar login con coordenadas
      const response = await login({
        email,
        password,
        latitude: coords.latitude,
        longitude: coords.longitude,
        accuracy: coords.accuracy,
      });

      // 3. Feedback visual informativo de auditoría
      if (response?.workplaceCheck?.isWorkplace) {
        toast.success(`¡Bienvenido! Conectado desde Sede de Trabajo 🏢`);
      } else if (response?.workplaceCheck?.resolvedAddress) {
        toast.info(`¡Bienvenido! Conectado desde ${response.workplaceCheck.resolvedAddress}`);
      } else {
        toast.success('¡Bienvenido a Hedra Realty!');
      }

      navigate('/dashboard');
    } catch (error: any) {
      console.error('Login error:', error);
      toast.error(error.response?.data?.message || 'Error al iniciar sesión');
    } finally {
      setIsLoading(false);
      setLocationStatus(null);
    }
  };

  return (
    <div className="min-h-dvh flex items-center justify-center bg-gradient-to-br from-primary-700 via-primary-800 to-gray-900 px-4 py-6">
      <div className="max-w-md w-full">
        {/* Logo y título */}
        <div className="text-center mb-6 sm:mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-white shadow-lg mb-4">
            <LogIn className="w-8 h-8 text-primary-600" />
          </div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Hedra Realty</h1>
          <p className="text-primary-200 mt-1 text-sm">Sistema de Control y Gestión Inmobiliaria</p>
        </div>

        {/* Formulario */}
        <div className="bg-white rounded-2xl shadow-2xl p-5 sm:p-8 border border-gray-100">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Iniciar Sesión</h2>
            <div className="flex items-center gap-1 text-xs text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200 font-medium">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Acceso Seguro</span>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1.5">
                Correo Electrónico
              </label>
              <input
                id="email"
                type="email"
                autoComplete="username"
                autoCapitalize="none"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition text-sm"
                placeholder="ejemplo@hedra.com"
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1.5">
                Contraseña
              </label>
              <input
                id="password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition text-sm"
                placeholder="••••••••"
              />
            </div>

            {locationStatus && (
              <div className="flex items-center gap-2 text-xs text-primary-700 bg-primary-50 p-2 rounded-lg">
                <MapPin className="w-3.5 h-3.5 animate-bounce" />
                <span>{locationStatus}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-primary-600 text-white py-3 rounded-xl font-medium hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 transition shadow-md shadow-primary-600/20 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? 'Iniciando sesión...' : 'Ingresar al Sistema'}
            </button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm text-gray-600">
              ¿No tienes cuenta?{' '}
              <Link to="/register" className="text-primary-600 hover:text-primary-700 font-medium">
                Regístrate aquí
              </Link>
            </p>
          </div>
        </div>

        {/* Credenciales de prueba */}
        <div className="mt-6 bg-white/10 backdrop-blur-md rounded-xl p-4 border border-white/10">
          <p className="text-xs text-white/90 font-semibold mb-1">Credenciales de prueba:</p>
          <p className="text-xs text-white/80 font-mono">Email: admin@hedra.com</p>
          <p className="text-xs text-white/80 font-mono">Password: Admin123!</p>
        </div>
      </div>
    </div>
  );
}
