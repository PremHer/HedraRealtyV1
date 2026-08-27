import { X, MapPin, Building2, Shield, Laptop, Globe, Navigation, Radio } from 'lucide-react';
import type { LoginAudit } from '../../types';

interface LocationMapModalProps {
  audit: LoginAudit | null;
  isOpen: boolean;
  onClose: () => void;
}

export function LocationMapModal({ audit, isOpen, onClose }: LocationMapModalProps) {
  if (!isOpen || !audit) return null;

  const lat = audit.gpsLat ?? audit.ipLat ?? -12.0464;
  const lng = audit.gpsLng ?? audit.ipLng ?? -77.0428;
  const hasGps = audit.gpsLat != null && audit.gpsLng != null;

  // URL del mapa OpenStreetMap centrado en las coordenadas del usuario
  const osmEmbedUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${lng - 0.008}%2C${lat - 0.006}%2C${lng + 0.008}%2C${lat + 0.006}&layer=mapnik&marker=${lat}%2C${lng}`;

  const formatDistance = (meters?: number) => {
    if (meters == null) return null;
    if (meters < 1000) return `${meters} metros`;
    return `${(meters / 1000).toFixed(2)} km`;
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full overflow-hidden border border-gray-100 animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="px-6 py-4 bg-gradient-to-r from-gray-900 via-gray-800 to-gray-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`p-2.5 rounded-xl ${audit.isWorkplace ? 'bg-emerald-500/20 text-emerald-400' : 'bg-amber-500/20 text-amber-400'}`}>
              {audit.isWorkplace ? <Building2 className="w-6 h-6" /> : <MapPin className="w-6 h-6" />}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-bold">Detalle de Acceso y Ubicación</h3>
                <span
                  className={`px-2.5 py-0.5 text-xs font-semibold rounded-full border ${
                    audit.status !== 'SUCCESS'
                      ? 'bg-red-500/20 text-red-300 border-red-500/30'
                      : audit.isWorkplace
                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                      : 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                  }`}
                >
                  {audit.status !== 'SUCCESS'
                    ? 'Intento Fallido'
                    : audit.isWorkplace
                    ? 'En Sede Laboral 🏢'
                    : 'Acceso Remoto 🏠'}
                </span>
              </div>
              <p className="text-xs text-gray-300">
                {audit.user ? `${audit.user.firstName} ${audit.user.lastName} (${audit.user.email})` : audit.email} •{' '}
                {new Date(audit.createdAt).toLocaleString('es-PE')}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-gray-400 hover:text-white rounded-lg hover:bg-white/10 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Mapa */}
          <div className="relative rounded-xl overflow-hidden border border-gray-200 shadow-inner bg-gray-100 h-72">
            <iframe
              title="Mapa de Ubicación"
              src={osmEmbedUrl}
              className="w-full h-full border-0"
              loading="lazy"
            />
            <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-md px-3 py-1.5 rounded-lg shadow text-xs font-medium text-gray-700 flex items-center gap-1.5 border border-gray-200">
              <Radio className={`w-3.5 h-3.5 ${hasGps ? 'text-emerald-600 animate-pulse' : 'text-blue-600'}`} />
              <span>{hasGps ? 'Coordenadas GPS de Alta Precisión' : 'Ubicación Estimada por IP'}</span>
            </div>
          </div>

          {/* Grid de Auditoría Forense */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Tarjeta 1: Análisis de Sede */}
            <div className="bg-gray-50 rounded-xl p-4 border border-gray-200/80">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-gray-500 mb-3">
                <Building2 className="w-4 h-4 text-primary-600" />
                <span>Control de Sede de Trabajo</span>
              </div>
              <div className="space-y-2 text-sm">
                <div>
                  <span className="text-xs text-gray-500 block">Sede Detectada / Asignada:</span>
                  <p className="font-semibold text-gray-900">
                    {audit.matchedWorkplace?.nombre || 'Sin Sede Asociada'}
                  </p>
                </div>
                {audit.distanceToWorkplace != null && (
                  <div>
                    <span className="text-xs text-gray-500 block">Distancia a la Sede:</span>
                    <p className="font-medium text-gray-800">
                      {formatDistance(audit.distanceToWorkplace)}
                    </p>
                  </div>
                )}
                {audit.matchedWorkplace?.direccion && (
                  <div>
                    <span className="text-xs text-gray-500 block">Dirección de la Sede:</span>
                    <p className="text-xs text-gray-600">{audit.matchedWorkplace.direccion}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Tarjeta 2: Ubicación Detectada */}
            <div className="bg-gray-50 rounded-xl p-4 border border-gray-200/80">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-gray-500 mb-3">
                <Navigation className="w-4 h-4 text-emerald-600" />
                <span>Geolocalización del Cliente</span>
              </div>
              <div className="space-y-2 text-sm">
                <div>
                  <span className="text-xs text-gray-500 block">Lugar Resuelto:</span>
                  <p className="font-semibold text-gray-900">{audit.resolvedAddress || 'Desconocido'}</p>
                </div>
                <div>
                  <span className="text-xs text-gray-500 block">Coordenadas:</span>
                  <p className="font-mono text-xs text-gray-700">
                    {lat.toFixed(6)}, {lng.toFixed(6)}
                  </p>
                </div>
                {audit.gpsAccuracy && (
                  <div>
                    <span className="text-xs text-gray-500 block">Margen de Error GPS:</span>
                    <p className="text-xs text-gray-600">± {Math.round(audit.gpsAccuracy)} metros</p>
                  </div>
                )}
              </div>
            </div>

            {/* Tarjeta 3: Red y Dispositivo */}
            <div className="bg-gray-50 rounded-xl p-4 border border-gray-200/80">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-gray-500 mb-3">
                <Globe className="w-4 h-4 text-blue-600" />
                <span>Red y Dispositivo</span>
              </div>
              <div className="space-y-2 text-sm">
                <div>
                  <span className="text-xs text-gray-500 block">Dirección IP Pública:</span>
                  <p className="font-mono font-semibold text-gray-900">{audit.ipAddress}</p>
                </div>
                <div>
                  <span className="text-xs text-gray-500 block">Proveedor de Internet (ISP):</span>
                  <p className="text-xs text-gray-700">{audit.ipIsp || 'No identificado'}</p>
                </div>
                <div>
                  <span className="text-xs text-gray-500 block">Navegador y Sistema:</span>
                  <div className="flex items-center gap-1.5 text-xs text-gray-800 font-medium">
                    <Laptop className="w-3.5 h-3.5 text-gray-500" />
                    <span>
                      {audit.browser || 'Navegador'} en {audit.os || 'SO'} ({audit.device || 'Desktop'})
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Razón de Alerta si existe */}
          {audit.suspiciousReason && (
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3">
              <Shield className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="text-xs font-bold text-amber-900 uppercase">Observación de Seguridad</h4>
                <p className="text-sm text-amber-800">{audit.suspiciousReason}</p>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 bg-gray-800 text-white rounded-xl text-sm font-medium hover:bg-gray-700 transition shadow-sm"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
}
