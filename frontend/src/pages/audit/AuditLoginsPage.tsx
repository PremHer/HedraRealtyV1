import { useState, useEffect, useCallback } from 'react';
import {
  ShieldCheck,
  Building2,
  MapPin,
  AlertTriangle,
  Users,
  Search,
  RotateCw,
  Eye,
  Calendar,
  Filter,
  Laptop,
  Smartphone,
  Tablet,
  Globe,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { auditService } from '../../services/auditService';
import { workplaceService } from '../../services/workplaceService';
import { LocationMapModal } from '../../components/modals/LocationMapModal';
import { toast } from 'sonner';
import type { LoginAudit, AuditStats, Workplace } from '../../types';

export function AuditLoginsPage() {
  const [audits, setAudits] = useState<LoginAudit[]>([]);
  const [stats, setStats] = useState<AuditStats | null>(null);
  const [workplaces, setWorkplaces] = useState<Workplace[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedAudit, setSelectedAudit] = useState<LoginAudit | null>(null);
  const [isMapModalOpen, setIsMapModalOpen] = useState(false);

  // Filtros
  const [search, setSearch] = useState('');
  const [workplaceId, setWorkplaceId] = useState('');
  const [locationType, setLocationType] = useState<string>('ALL'); // 'ALL' | 'WORKPLACE' | 'REMOTE' | 'FAILED'
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  const loadData = useCallback(async () => {
    try {
      setIsLoading(true);

      const params: any = { page, limit: 15 };
      if (search) params.search = search;
      if (workplaceId) params.workplaceId = workplaceId;
      if (locationType === 'WORKPLACE') params.isWorkplace = true;
      if (locationType === 'REMOTE') params.isWorkplace = false;
      if (locationType === 'FAILED') params.status = 'FAILED_CREDENTIALS';
      if (startDate) params.startDate = startDate;
      if (endDate) params.endDate = endDate;

      const [auditRes, statsRes, workplacesRes] = await Promise.all([
        auditService.getLogins(params),
        auditService.getStats(),
        workplaceService.getActive(),
      ]);

      setAudits(auditRes.data);
      setTotalPages(auditRes.meta.totalPages);
      setTotalCount(auditRes.meta.total);
      setStats(statsRes);
      setWorkplaces(workplacesRes);
    } catch (error: any) {
      console.error('Error cargando auditoría:', error);
      toast.error('Error al cargar datos de auditoría');
    } finally {
      setIsLoading(false);
    }
  }, [page, search, workplaceId, locationType, startDate, endDate]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleOpenMap = (audit: LoginAudit) => {
    setSelectedAudit(audit);
    setIsMapModalOpen(true);
  };

  const getDeviceIcon = (device?: string) => {
    switch (device) {
      case 'Mobile':
        return <Smartphone className="w-4 h-4 text-purple-600" />;
      case 'Tablet':
        return <Tablet className="w-4 h-4 text-indigo-600" />;
      default:
        return <Laptop className="w-4 h-4 text-blue-600" />;
    }
  };

  return (
    <div className="min-h-full bg-gray-50/50 pb-12">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-primary-50 rounded-xl border border-primary-100">
                <ShieldCheck className="w-7 h-7 text-primary-600" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Control y Auditoría de Accesos</h1>
                <p className="text-sm text-gray-500">
                  Supervisión de inicios de sesión, ubicaciones y control de asistencia en sedes
                </p>
              </div>
            </div>
            <button
              onClick={() => loadData()}
              disabled={isLoading}
              className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50 transition shadow-sm"
            >
              <RotateCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
              Actualizar
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-8 space-y-6">
        {/* KPI Cards */}
        {stats && (
          <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-5">
            {/* KPI 1: Inicios de Sesión Hoy */}
            <div className="bg-white rounded-2xl p-4 sm:p-5 shadow-sm border border-gray-200/80">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Inicios Hoy
                  </p>
                  <h3 className="text-3xl font-bold text-gray-900 mt-1">
                    {stats.today.totalLogins}
                  </h3>
                  <p className="text-xs text-gray-500 mt-1">
                    {stats.today.activeUsersToday} usuarios activos hoy
                  </p>
                </div>
                <div className="hidden sm:block p-3 bg-blue-50 text-blue-600 rounded-xl border border-blue-100">
                  <Users className="w-6 h-6" />
                </div>
              </div>
            </div>

            {/* KPI 2: En Sede Laboral */}
            <div className="bg-white rounded-2xl p-4 sm:p-5 shadow-sm border border-gray-200/80">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                    En Sede / Oficina
                  </p>
                  <div className="flex items-baseline gap-2 mt-1">
                    <h3 className="text-3xl font-bold text-emerald-600">
                      {stats.today.inWorkplace}
                    </h3>
                    <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                      {stats.today.workplaceRatePercentage}%
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">Dentro del radio de la sede</p>
                </div>
                <div className="hidden sm:block p-3 bg-emerald-50 text-emerald-600 rounded-xl border border-emerald-100">
                  <Building2 className="w-6 h-6" />
                </div>
              </div>
            </div>

            {/* KPI 3: Remoto / Fuera de Sede */}
            <div className="bg-white rounded-2xl p-4 sm:p-5 shadow-sm border border-gray-200/80">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Remoto / Fuera de Sede
                  </p>
                  <h3 className="text-3xl font-bold text-amber-600 mt-1">
                    {stats.today.outOfWorkplace}
                  </h3>
                  <p className="text-xs text-gray-500 mt-1">Logins fuera del radio oficial</p>
                </div>
                <div className="hidden sm:block p-3 bg-amber-50 text-amber-600 rounded-xl border border-amber-100">
                  <MapPin className="w-6 h-6" />
                </div>
              </div>
            </div>

            {/* KPI 4: Intentos Fallidos / Alertas */}
            <div className="bg-white rounded-2xl p-4 sm:p-5 shadow-sm border border-gray-200/80">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Intentos Fallidos
                  </p>
                  <h3 className="text-3xl font-bold text-red-600 mt-1">
                    {stats.today.failedAttempts}
                  </h3>
                  <p className="text-xs text-gray-500 mt-1">Credenciales inválidas hoy</p>
                </div>
                <div className="hidden sm:block p-3 bg-red-50 text-red-600 rounded-xl border border-red-100">
                  <AlertTriangle className="w-6 h-6" />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Panel de Filtros */}
        <div className="bg-white rounded-2xl p-4 sm:p-5 shadow-sm border border-gray-200/80 space-y-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-gray-700">
            <Filter className="w-4 h-4 text-primary-600" />
            <span>Filtros de Búsqueda</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {/* Buscador de texto */}
            <div className="relative lg:col-span-2">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Buscar por colaborador, email, IP o ciudad..."
                className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition"
              />
            </div>

            {/* Selector de Tipo de Ubicación */}
            <div>
              <select
                value={locationType}
                onChange={(e) => {
                  setLocationType(e.target.value);
                  setPage(1);
                }}
                className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition bg-white"
              >
                <option value="ALL">Todas las Conexiones</option>
                <option value="WORKPLACE">🏢 Solo en Sede / Oficina</option>
                <option value="REMOTE">🏠 Solo Fuera de Sede (Remoto)</option>
                <option value="FAILED">❌ Solo Intentos Fallidos</option>
              </select>
            </div>

            {/* Selector de Sede */}
            <div>
              <select
                value={workplaceId}
                onChange={(e) => {
                  setWorkplaceId(e.target.value);
                  setPage(1);
                }}
                className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition bg-white"
              >
                <option value="">Todas las Sedes</option>
                {workplaces.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.nombre}
                  </option>
                ))}
              </select>
            </div>

            {/* Rango de Fechas */}
            <div className="flex items-center gap-2">
              <input
                type="date"
                value={startDate}
                onChange={(e) => {
                  setStartDate(e.target.value);
                  setPage(1);
                }}
                className="w-full min-w-0 px-2 sm:px-2.5 py-2 border border-gray-300 rounded-xl text-xs focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition"
              />
              <span className="text-gray-400 text-xs">a</span>
              <input
                type="date"
                value={endDate}
                onChange={(e) => {
                  setEndDate(e.target.value);
                  setPage(1);
                }}
                className="w-full min-w-0 px-2 sm:px-2.5 py-2 border border-gray-300 rounded-xl text-xs focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition"
              />
            </div>
          </div>
        </div>

        {/* Tabla de Auditoría */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200/80 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="table-cards min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50/80">
                <tr>
                  <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Fecha y Hora
                  </th>
                  <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Colaborador
                  </th>
                  <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Lugar de Trabajo
                  </th>
                  <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Ubicación Detectada
                  </th>
                  <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    IP & ISP
                  </th>
                  <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Dispositivo
                  </th>
                  <th className="px-6 py-3.5 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Detalle
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-100">
                {isLoading ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-12 text-center text-gray-500">
                      <div className="flex flex-col items-center justify-center gap-2">
                        <RotateCw className="w-6 h-6 animate-spin text-primary-600" />
                        <span className="text-sm">Cargando registros de auditoría...</span>
                      </div>
                    </td>
                  </tr>
                ) : audits.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-12 text-center text-gray-500">
                      <div className="flex flex-col items-center justify-center gap-2">
                        <ShieldCheck className="w-8 h-8 text-gray-300" />
                        <span className="text-base font-medium text-gray-700">
                          No se encontraron registros
                        </span>
                        <span className="text-xs text-gray-400">
                          Ajusta los filtros para visualizar más eventos
                        </span>
                      </div>
                    </td>
                  </tr>
                ) : (
                  audits.map((audit) => {
                    const isSuccess = audit.status === 'SUCCESS';
                    return (
                      <tr key={audit.id} className="hover:bg-gray-50/70 transition">
                        {/* Fecha y Hora */}
                        <td data-label="Fecha y Hora" className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center gap-2 text-sm text-gray-900">
                            <Calendar className="w-4 h-4 text-gray-400" />
                            <div>
                              <p className="font-medium">
                                {new Date(audit.createdAt).toLocaleDateString('es-PE')}
                              </p>
                              <p className="text-xs text-gray-500">
                                {new Date(audit.createdAt).toLocaleTimeString('es-PE', {
                                  hour: '2-digit',
                                  minute: '2-digit',
                                  second: '2-digit',
                                })}
                              </p>
                            </div>
                          </div>
                        </td>

                        {/* Colaborador */}
                        <td data-label="Colaborador" data-cell="title" className="px-6 py-4 whitespace-nowrap">
                          {audit.user ? (
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center font-bold text-xs">
                                {audit.user.firstName[0]}
                                {audit.user.lastName[0]}
                              </div>
                              <div>
                                <p className="text-sm font-semibold text-gray-900">
                                  {audit.user.firstName} {audit.user.lastName}
                                </p>
                                <p className="text-xs text-gray-500">{audit.user.email}</p>
                              </div>
                            </div>
                          ) : (
                            <div className="text-sm text-gray-700 font-mono">{audit.email}</div>
                          )}
                        </td>

                        {/* Estado / Sede */}
                        <td data-label="Lugar de Trabajo" className="px-6 py-4 whitespace-nowrap">
                          {!isSuccess ? (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-red-50 text-red-700 border border-red-200">
                              <AlertTriangle className="w-3.5 h-3.5" />
                              Intento Fallido
                            </span>
                          ) : audit.isWorkplace ? (
                            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                              <Building2 className="w-3.5 h-3.5" />
                              <span>En Sede: {audit.matchedWorkplace?.nombre || 'Oficina'}</span>
                            </div>
                          ) : (
                            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                              <MapPin className="w-3.5 h-3.5" />
                              <span>
                                Fuera de Sede{' '}
                                {audit.distanceToWorkplace != null
                                  ? `(${(audit.distanceToWorkplace / 1000).toFixed(1)} km)`
                                  : '(Remoto)'}
                              </span>
                            </div>
                          )}
                        </td>

                        {/* Ubicación Detectada */}
                        <td data-label="Ubicación Detectada" className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">
                            <p className="font-medium">{audit.ipCity || 'Lima'}, {audit.ipCountry || 'Perú'}</p>
                            <p className="text-xs text-gray-500 lg:truncate lg:max-w-xs" title={audit.resolvedAddress}>
                              {audit.resolvedAddress || 'Dirección aproximada'}
                            </p>
                          </div>
                        </td>

                        {/* IP & ISP */}
                        <td data-label="IP & ISP" className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm">
                            <div className="flex items-center gap-1.5 font-mono text-xs font-semibold text-gray-800">
                              <Globe className="w-3.5 h-3.5 text-gray-400" />
                              <span>{audit.ipAddress}</span>
                            </div>
                            <p className="text-xs text-gray-500 lg:truncate lg:max-w-[150px]" title={audit.ipIsp}>
                              {audit.ipIsp || 'ISP Local'}
                            </p>
                          </div>
                        </td>

                        {/* Dispositivo */}
                        <td data-label="Dispositivo" className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center gap-2 text-xs text-gray-700">
                            {getDeviceIcon(audit.device)}
                            <div>
                              <p className="font-medium">{audit.browser || 'Navegador'}</p>
                              <p className="text-gray-400">{audit.os || 'SO'}</p>
                            </div>
                          </div>
                        </td>

                        {/* Acciones */}
                        <td data-label="Detalle" data-cell="actions" className="px-6 py-4 whitespace-nowrap text-right text-sm">
                          <button
                            onClick={() => handleOpenMap(audit)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-primary-50 hover:bg-primary-100 text-primary-700 rounded-lg text-xs font-medium transition border border-primary-200"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>Ver Mapa</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Paginación */}
          <div className="px-4 sm:px-6 py-4 bg-gray-50 border-t border-gray-200 flex flex-col sm:flex-row items-center justify-between gap-3">
            <p className="text-xs text-gray-500">
              Mostrando <span className="font-semibold">{audits.length}</span> de{' '}
              <span className="font-semibold">{totalCount}</span> registros
            </p>
            <div className="flex items-center gap-2">
              <button
                aria-label="Página anterior"
                onClick={() => setPage((p) => Math.max(p - 1, 1))}
                disabled={page <= 1 || isLoading}
                className="p-2 bg-white border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="text-xs font-medium text-gray-700">
                Página {page} de {totalPages || 1}
              </span>
              <button
                aria-label="Página siguiente"
                onClick={() => setPage((p) => Math.min(p + 1, totalPages))}
                disabled={page >= totalPages || isLoading}
                className="p-2 bg-white border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </main>

      {/* Modal de Mapa Interactivo */}
      <LocationMapModal
        audit={selectedAudit}
        isOpen={isMapModalOpen}
        onClose={() => {
          setIsMapModalOpen(false);
          setSelectedAudit(null);
        }}
      />
    </div>
  );
}
