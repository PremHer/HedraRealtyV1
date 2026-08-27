import { useState, useEffect } from 'react';
import { X, Building2, Radio, Globe, Navigation } from 'lucide-react';
import { workplaceService } from '../../services/workplaceService';
import { toast } from 'sonner';
import type { Workplace } from '../../types';

interface WorkplaceFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  workplace?: Workplace | null;
}

export function WorkplaceFormModal({
  isOpen,
  onClose,
  onSuccess,
  workplace,
}: WorkplaceFormModalProps) {
  const [nombre, setNombre] = useState('');
  const [codigo, setCodigo] = useState('');
  const [direccion, setDireccion] = useState('');
  const [referencia, setReferencia] = useState('');
  const [latitud, setLatitud] = useState<number>(-12.0984);
  const [longitud, setLongitud] = useState<number>(-77.0345);
  const [radioMetros, setRadioMetros] = useState<number>(150);
  const [ipsAutorizadas, setIpsAutorizadas] = useState('');
  const [esActivo, setEsActivo] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [isCapturingGps, setIsCapturingGps] = useState(false);

  useEffect(() => {
    if (workplace) {
      setNombre(workplace.nombre);
      setCodigo(workplace.codigo || '');
      setDireccion(workplace.direccion);
      setReferencia(workplace.referencia || '');
      setLatitud(workplace.latitud);
      setLongitud(workplace.longitud);
      setRadioMetros(workplace.radioMetros || 150);
      setIpsAutorizadas(workplace.ipsAutorizadas || '');
      setEsActivo(workplace.esActivo);
    } else {
      setNombre('');
      setCodigo('');
      setDireccion('');
      setReferencia('');
      setLatitud(-12.0984); // Lima centro/San Isidro default
      setLongitud(-77.0345);
      setRadioMetros(150);
      setIpsAutorizadas('');
      setEsActivo(true);
    }
  }, [workplace, isOpen]);

  const handleCaptureCurrentLocation = () => {
    if (!('geolocation' in navigator)) {
      toast.error('Tu navegador no soporta geolocalización');
      return;
    }

    setIsCapturingGps(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLatitud(parseFloat(pos.coords.latitude.toFixed(6)));
        setLongitud(parseFloat(pos.coords.longitude.toFixed(6)));
        toast.success('Ubicación capturada con éxito desde el GPS');
        setIsCapturingGps(false);
      },
      (err) => {
        toast.error(`Error al obtener ubicación: ${err.message}`);
        setIsCapturingGps(false);
      },
      { enableHighAccuracy: true, timeout: 5000 }
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const payload = {
        nombre,
        codigo: codigo || undefined,
        direccion,
        referencia: referencia || undefined,
        latitud: Number(latitud),
        longitud: Number(longitud),
        radioMetros: Number(radioMetros),
        ipsAutorizadas: ipsAutorizadas || undefined,
        esActivo,
      };

      if (workplace) {
        await workplaceService.update(workplace.id, payload);
        toast.success('Sede de trabajo actualizada exitosamente');
      } else {
        await workplaceService.create(payload);
        toast.success('Sede de trabajo creada exitosamente');
      }

      onSuccess();
      onClose();
    } catch (error: any) {
      console.error('Error guardando sede:', error);
      toast.error(error.response?.data?.message || 'Error al guardar sede de trabajo');
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  const osmPreviewUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${longitud - 0.005}%2C${latitud - 0.004}%2C${longitud + 0.005}%2C${latitud + 0.004}&layer=mapnik&marker=${latitud}%2C${longitud}`;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full overflow-hidden border border-gray-100 animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="px-6 py-4 bg-gray-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary-600 rounded-xl text-white">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold">
                {workplace ? 'Editar Sede de Trabajo' : 'Nueva Sede / Oficina'}
              </h3>
              <p className="text-xs text-gray-300">
                Configura la ubicación geográfica, geocerca e IPs para el control de asistencia
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-gray-400 hover:text-white rounded-lg hover:bg-white/10 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                Nombre de la Sede *
              </label>
              <input
                type="text"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                required
                placeholder="Ej: Sede Central San Isidro"
                className="w-full px-3.5 py-2 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                Código Identificador (Opcional)
              </label>
              <input
                type="text"
                value={codigo}
                onChange={(e) => setCodigo(e.target.value)}
                placeholder="Ej: SEDE-01"
                className="w-full px-3.5 py-2 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none uppercase font-mono"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
              Dirección Física *
            </label>
            <input
              type="text"
              value={direccion}
              onChange={(e) => setDireccion(e.target.value)}
              required
              placeholder="Ej: Av. República de Panamá 3545, San Isidro, Lima"
              className="w-full px-3.5 py-2 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
              Referencia
            </label>
            <input
              type="text"
              value={referencia}
              onChange={(e) => setReferencia(e.target.value)}
              placeholder="Ej: Frente a Torre Begonias, Piso 8"
              className="w-full px-3.5 py-2 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
            />
          </div>

          {/* Configuración GPS y Geocerca */}
          <div className="p-4 bg-gray-50 rounded-xl border border-gray-200 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold uppercase text-gray-700 tracking-wider">
                <Navigation className="w-4 h-4 text-emerald-600" />
                <span>Geolocalización GPS & Geocerca</span>
              </div>
              <button
                type="button"
                onClick={handleCaptureCurrentLocation}
                disabled={isCapturingGps}
                className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-lg text-xs font-medium hover:bg-emerald-100 transition"
              >
                <Radio className={`w-3.5 h-3.5 ${isCapturingGps ? 'animate-spin' : ''}`} />
                <span>{isCapturingGps ? 'Capturando...' : 'Fijar mi ubicación actual'}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs text-gray-600 font-medium mb-1">Latitud GPS *</label>
                <input
                  type="number"
                  step="any"
                  value={latitud}
                  onChange={(e) => setLatitud(parseFloat(e.target.value) || 0)}
                  required
                  className="w-full px-3 py-1.5 border border-gray-300 rounded-lg text-xs font-mono focus:ring-2 focus:ring-primary-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs text-gray-600 font-medium mb-1">Longitud GPS *</label>
                <input
                  type="number"
                  step="any"
                  value={longitud}
                  onChange={(e) => setLongitud(parseFloat(e.target.value) || 0)}
                  required
                  className="w-full px-3 py-1.5 border border-gray-300 rounded-lg text-xs font-mono focus:ring-2 focus:ring-primary-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs text-gray-600 font-medium mb-1">
                  Radio de Geocerca (Metros) *
                </label>
                <input
                  type="number"
                  min="20"
                  max="5000"
                  value={radioMetros}
                  onChange={(e) => setRadioMetros(parseInt(e.target.value, 10) || 150)}
                  required
                  className="w-full px-3 py-1.5 border border-gray-300 rounded-lg text-xs font-semibold text-primary-700 focus:ring-2 focus:ring-primary-500 outline-none"
                />
              </div>
            </div>

            {/* Vista previa del Mapa */}
            <div className="rounded-lg overflow-hidden border border-gray-200 h-40 bg-gray-100">
              <iframe
                title="Vista previa del mapa"
                src={osmPreviewUrl}
                className="w-full h-full border-0"
                loading="lazy"
              />
            </div>
          </div>

          {/* IPs Corporativas Autorizadas */}
          <div>
            <div className="flex items-center gap-1.5 mb-1">
              <Globe className="w-3.5 h-3.5 text-blue-600" />
              <label className="text-xs font-semibold text-gray-700 uppercase tracking-wider">
                IPs Públicas Autorizadas (Opcional)
              </label>
            </div>
            <input
              type="text"
              value={ipsAutorizadas}
              onChange={(e) => setIpsAutorizadas(e.target.value)}
              placeholder="Ej: 190.235.12.44, 200.48.55.10"
              className="w-full px-3.5 py-2 border border-gray-300 rounded-xl text-sm font-mono focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
            />
            <p className="text-xs text-gray-400 mt-1">
              Separadas por comas. Si el colaborador se conecta desde esta IP, se validará como presencia en oficina.
            </p>
          </div>

          {/* Switch Activo */}
          <div className="flex items-center gap-3 pt-2">
            <input
              type="checkbox"
              id="esActivo"
              checked={esActivo}
              onChange={(e) => setEsActivo(e.target.checked)}
              className="w-4 h-4 text-primary-600 rounded border-gray-300 focus:ring-primary-500"
            />
            <label htmlFor="esActivo" className="text-sm font-medium text-gray-700 cursor-pointer">
              Sede de trabajo activa y disponible para asignación
            </label>
          </div>

          {/* Footer */}
          <div className="pt-4 border-t border-gray-200 flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-xl text-sm font-medium hover:bg-gray-50 transition"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="px-5 py-2 bg-primary-600 text-white rounded-xl text-sm font-medium hover:bg-primary-700 transition shadow-sm disabled:opacity-50"
            >
              {isLoading ? 'Guardando...' : workplace ? 'Actualizar Sede' : 'Crear Sede'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
