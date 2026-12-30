import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Building2, MapPin, Calendar, TrendingUp, ShoppingCart, DollarSign } from 'lucide-react';
import { toast } from 'sonner';
import { proyectoService } from '../../services/proyectoService';
import type { Proyecto } from '../../types/proyecto';
import { UnidadesTab } from './tabs/UnidadesTab';
import { VentasTab } from './tabs/VentasTab';
import { ComisionesTab } from './tabs/ComisionesTab';

type TabType = 'general' | 'unidades' | 'ventas' | 'comisiones' | 'documentos' | 'finanzas';

export function ProyectoDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [proyecto, setProyecto] = useState<Proyecto | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<TabType>('general');

  useEffect(() => {
    if (id) {
      loadProyecto();
    }
  }, [id]);

  const loadProyecto = async () => {
    try {
      setIsLoading(true);
      const data = await proyectoService.getById(id!);
      setProyecto(data);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Error al cargar proyecto');
      navigate('/proyectos');
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">Cargando...</div>
      </div>
    );
  }

  if (!proyecto) {
    return null;
  }

  const tabs = [
    { key: 'general' as TabType, label: 'General', icon: Building2 },
    { key: 'unidades' as TabType, label: 'Unidades', icon: MapPin },
    { key: 'ventas' as TabType, label: 'Ventas', icon: ShoppingCart },
    { key: 'comisiones' as TabType, label: 'Comisiones', icon: DollarSign },
    { key: 'documentos' as TabType, label: 'Documentos', icon: Calendar },
    { key: 'finanzas' as TabType, label: 'Finanzas', icon: TrendingUp },
  ];

  return (
    <div className="p-4 sm:p-6 space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="flex items-center gap-2 sm:gap-4">
        <button
          onClick={() => navigate('/proyectos')}
          aria-label="Volver a proyectos"
          className="flex-shrink-0 p-2 hover:bg-gray-100 rounded-lg transition"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="min-w-0">
          <h1 className="break-words text-2xl sm:text-3xl font-bold text-gray-900">{proyecto.nombre}</h1>
          <p className="text-gray-600 mt-1">
            {proyecto.empresa?.razonSocial} • {proyecto.tipo}
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="-mx-4 sm:mx-0 border-b border-gray-200 overflow-x-auto scrollbar-none">
        <nav className="flex w-max gap-6 sm:gap-8 px-4 sm:px-0">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.key}
                onClick={(e) => {
                  setActiveTab(tab.key);
                  e.currentTarget.scrollIntoView({ block: 'nearest', inline: 'center' });
                }}
                className={`
                  flex items-center gap-2 py-3 sm:py-4 px-1 whitespace-nowrap border-b-2 font-medium text-sm transition
                  ${
                    activeTab === tab.key
                      ? 'border-primary-600 text-primary-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }
                `}
              >
                <Icon className="w-5 h-5" />
                {tab.label}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Tab Content */}
      <div className="bg-white rounded-lg shadow">
        {activeTab === 'general' && (
          <div className="p-4 sm:p-6 space-y-4 sm:space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="text-sm font-medium text-gray-700">Descripción</label>
                <p className="mt-1 text-gray-900">{proyecto.descripcion || '-'}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">Estado</label>
                <p className="mt-1 text-gray-900">{proyecto.status}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">Dirección</label>
                <p className="mt-1 text-gray-900">{proyecto.direccion || '-'}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">Ciudad</label>
                <p className="mt-1 text-gray-900">{proyecto.ciudad || '-'}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">Área Total</label>
                <p className="mt-1 text-gray-900">
                  {proyecto.areaTotal ? `${proyecto.areaTotal} m²` : '-'}
                </p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">Fecha Inicio</label>
                <p className="mt-1 text-gray-900">
                  {proyecto.fechaInicio
                    ? new Date(proyecto.fechaInicio).toLocaleDateString()
                    : '-'}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="text-sm font-medium text-gray-700">
                  Avance Documentación
                </label>
                <div className="mt-2">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm text-gray-600">
                      {proyecto.avanceDocumentacion}%
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-blue-600 h-2 rounded-full"
                      style={{ width: `${proyecto.avanceDocumentacion}%` }}
                    />
                  </div>
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">
                  Avance Ejecución
                </label>
                <div className="mt-2">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm text-gray-600">
                      {proyecto.avanceEjecucion}%
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-green-600 h-2 rounded-full"
                      style={{ width: `${proyecto.avanceEjecucion}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'unidades' && <UnidadesTab proyectoId={proyecto.id} />}

        {activeTab === 'ventas' && <VentasTab proyectoId={proyecto.id} />}

        {activeTab === 'comisiones' && <ComisionesTab proyectoId={proyecto.id} />}

        {activeTab === 'documentos' && (
          <div className="p-6 text-center text-gray-500">
            Sección de documentos en desarrollo
          </div>
        )}

        {activeTab === 'finanzas' && (
          <div className="p-6 text-center text-gray-500">
            Sección de finanzas en desarrollo
          </div>
        )}
      </div>
    </div>
  );
}
