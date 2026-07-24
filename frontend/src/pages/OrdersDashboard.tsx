import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Clock, PenTool, LayoutGrid, List, ChevronRight } from 'lucide-react';
import { WorkOrder } from '@tallerflow/shared';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { httpsCallable } from 'firebase/functions';
import { db, functions } from '../../lib/firebase';
import { DoubleConfirmModal } from '../components/DoubleConfirmModal';
import { useAuth } from '../contexts/AuthContext';
import { useTenant } from '../contexts/TenantContext';

export function OrdersDashboard() {
  const { tenantId } = useAuth();
  const { t } = useTenant();
  const navigate = useNavigate();
  const [orders, setOrders] = useState<WorkOrder[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [viewMode, setViewMode] = useState<'kanban' | 'table'>('table');
  const [loading, setLoading] = useState(true);
  const [selectedOrderToDeliver, setSelectedOrderToDeliver] = useState<string | null>(null);

  const handleDeliver = async () => {
    if (!selectedOrderToDeliver) return;
    try {
      setLoading(true);
      const deliverFn = httpsCallable(functions, 'deliverWorkOrder');
      await deliverFn({ workOrderId: selectedOrderToDeliver });
      setSelectedOrderToDeliver(null);
    } catch (e) {
      console.error(e);
      alert('Error al entregar la orden');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!tenantId) return;

    const q = query(
      collection(db, 'work_orders'),
      where('tenant_id', '==', tenantId)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as WorkOrder[];
      setOrders(data);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [tenantId]);

  const COLUMNS = [
    { id: 'RECIBIDO', title: 'Recibido', color: 'border-yellow-200 dark:border-yellow-900/50', bg: 'bg-yellow-50 dark:bg-yellow-900/10' },
    { id: 'DIAGNOSTICADO', title: 'Diagnosticado', color: 'border-blue-200 dark:border-blue-900/50', bg: 'bg-blue-50 dark:bg-blue-900/10' },
    { id: 'PRESUPUESTADO', title: 'Presupuestado', color: 'border-purple-200 dark:border-purple-900/50', bg: 'bg-purple-50 dark:bg-purple-900/10' },
    { id: 'APROBADO', title: 'Aprobado', color: 'border-emerald-200 dark:border-emerald-900/50', bg: 'bg-emerald-50 dark:bg-emerald-900/10' },
    { id: 'EN_REPARACION', title: 'En Reparación', color: 'border-orange-200 dark:border-orange-900/50', bg: 'bg-orange-50 dark:bg-orange-900/10' },
    { id: 'LISTO_PARA_ENTREGAR', title: 'Listo', color: 'border-green-200 dark:border-green-900/50', bg: 'bg-green-50 dark:bg-green-900/10' },
    { id: 'ENTREGADO', title: 'Entregado', color: 'border-slate-200 dark:border-slate-700', bg: 'bg-slate-50 dark:bg-slate-800/50' }
  ];

  const filteredOrders = orders.filter(order => 
    order.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
    (order.id && order.id.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="max-w-7xl mx-auto space-y-6 font-sans flex flex-col h-[calc(100vh-6rem)]">
      
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 shrink-0">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Tablero de Órdenes</h2>
          <p className="text-slate-600 dark:text-slate-400 mt-1">Supervisa el flujo de trabajo en tiempo real.</p>
        </div>
      </div>

      {/* Filters and Search */}
      <div className="bg-white dark:bg-slate-800 p-4 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 flex flex-col md:flex-row gap-4 shrink-0 justify-between">
        <div className="relative flex-1 max-w-md">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-slate-400" />
          </div>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar por ID o título..."
            className="block w-full pl-10 pr-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-slate-50 dark:bg-slate-700/50 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 sm:text-sm transition-colors"
          />
        </div>
        
        <div className="flex bg-slate-100 dark:bg-slate-700/50 p-1 rounded-lg shrink-0">
          <button 
            onClick={() => setViewMode('table')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-bold transition-colors ${viewMode === 'table' ? 'bg-white dark:bg-slate-800 text-primary-600 shadow-sm' : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`}
          >
            <List size={16} /> Lista
          </button>
          <button 
            onClick={() => setViewMode('kanban')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-bold transition-colors ${viewMode === 'kanban' ? 'bg-white dark:bg-slate-800 text-primary-600 shadow-sm' : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`}
          >
            <LayoutGrid size={16} /> Tablero
          </button>
        </div>
      </div>

      {/* Kanban Board */}
      <div className="flex-1 overflow-x-auto pb-4">
        {loading ? (
          <div className="flex items-center justify-center h-64 text-slate-500">Cargando tablero...</div>
        ) : (
          <>
            {viewMode === 'kanban' ? (
              <div className="flex gap-4 h-full min-w-max">
                {COLUMNS.map(column => {
                  const columnOrders = filteredOrders.filter(o => o.status === column.id);
                  return (
                    <div key={column.id} className={`w-80 flex flex-col rounded-xl border ${column.color} ${column.bg}`}>
                      <div className="p-3 border-b border-inherit flex items-center justify-between">
                        <h3 className="font-bold text-sm text-slate-700 dark:text-slate-300">{column.title}</h3>
                        <span className="bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 text-xs font-bold px-2 py-1 rounded-full shadow-sm border border-inherit">
                          {columnOrders.length}
                        </span>
                      </div>
                      <div className="p-3 flex-1 overflow-y-auto space-y-3">
                        {columnOrders.map(order => (
                          <div 
                            key={order.id} 
                            onClick={() => {
                              if (order.status === 'DIAGNOSTICADO') {
                                navigate(`/orders/${order.id}/process`);
                              } else if (order.status === 'PRESUPUESTADO') {
                                navigate(`/orders/${order.id}/budget`);
                              } else if (order.status === 'LISTO_PARA_ENTREGAR') {
                                setSelectedOrderToDeliver(order.id!);
                              }
                            }}
                            className={`p-4 rounded-xl shadow-sm border cursor-pointer transition-colors group relative overflow-hidden ${
                              order.is_paused 
                                ? 'bg-yellow-50/50 dark:bg-yellow-900/10 border-yellow-200/50 dark:border-yellow-700/30 opacity-75 grayscale-[30%]'
                                : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-primary-400 dark:hover:border-primary-500'
                            }`}
                          >
                            {order.is_paused && (
                              <div className="absolute top-0 right-0 w-16 h-16 pointer-events-none overflow-hidden">
                                <div className="absolute top-4 -right-6 w-24 text-[10px] font-bold text-center text-yellow-800 dark:text-yellow-100 bg-yellow-300 dark:bg-yellow-600 uppercase tracking-widest transform rotate-45 shadow-sm">
                                  Pausada
                                </div>
                              </div>
                            )}
                            <div className="flex items-center justify-between mb-2">
                              <span className="text-xs font-bold text-slate-500">
                                {order.id?.substring(0,8) || 'Nueva'}
                              </span>
                              <span className="text-xs font-medium text-slate-400 flex items-center gap-1">
                                <Clock size={12} />
                                {order.created_at ? new Date(order.created_at).toLocaleDateString() : ''}
                              </span>
                            </div>
                            <h4 className="font-bold text-slate-900 dark:text-white text-sm mb-2 line-clamp-2 leading-tight">
                              {order.title}
                            </h4>
                            
                              {(order.assigned_to || order.metric_at_entry) && (
                                <div className="pt-3 mt-2 border-t border-slate-100 dark:border-slate-700 flex items-center justify-between text-xs">
                                  <div className="flex items-center gap-1 text-slate-500">
                                    <PenTool size={12} />
                                    <span className="truncate max-w-[100px]" title={order.mechanic_name || 'Asignada'}>
                                      {order.mechanic_name || (order.assigned_to ? 'Asignada' : 'Sin asignar')}
                                    </span>
                                  </div>
                                {order.metric_at_entry && (
                                  <span className="font-medium text-slate-600 dark:text-slate-400">
                                    {t.metric}: {order.metric_at_entry.toLocaleString()}
                                  </span>
                                )}
                              </div>
                            )}
                          </div>
                        ))}
                        {columnOrders.length === 0 && (
                          <div className="h-24 border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-xl flex items-center justify-center opacity-50">
                            <span className="text-xs text-slate-500 font-medium">Arrastra aquí</span>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden">
                <table className="w-full text-left border-collapse min-w-[800px]">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-slate-900/50 border-b border-slate-200 dark:border-slate-700">
                      <th className="px-4 py-3 text-xs font-bold text-slate-500 uppercase">Orden</th>
                      <th className="px-4 py-3 text-xs font-bold text-slate-500 uppercase">Título</th>
                      <th className="px-4 py-3 text-xs font-bold text-slate-500 uppercase">Estado</th>
                      <th className="px-4 py-3 text-xs font-bold text-slate-500 uppercase">Detalles</th>
                      <th className="px-4 py-3 text-xs font-bold text-slate-500 uppercase text-right">Acciones</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-700/50">
                    {filteredOrders.length === 0 ? (
                      <tr><td colSpan={5} className="p-8 text-center text-slate-500">No hay órdenes para mostrar</td></tr>
                    ) : (
                      filteredOrders.map(order => {
                        const col = COLUMNS.find(c => c.id === order.status) || COLUMNS[0];
                        return (
                          <tr key={order.id} className={`hover:bg-slate-50/50 dark:hover:bg-slate-800/50 transition-colors ${order.is_paused ? 'opacity-75 bg-yellow-50/20' : ''}`}>
                            <td className="px-4 py-3 align-top">
                              <div className="text-xs font-bold text-slate-500 mb-1">{order.id?.substring(0,8)}</div>
                              <div className="text-xs text-slate-400 flex items-center gap-1"><Clock size={12}/>{order.created_at ? new Date(order.created_at).toLocaleDateString() : ''}</div>
                            </td>
                            <td className="px-4 py-3 align-top">
                              <div className="font-bold text-sm text-slate-900 dark:text-white line-clamp-2">{order.title}</div>
                              {order.is_paused && <span className="inline-block mt-1 text-[10px] bg-yellow-100 text-yellow-800 px-1.5 py-0.5 rounded font-bold uppercase border border-yellow-200">Pausada</span>}
                            </td>
                            <td className="px-4 py-3 align-top">
                              <span className={`inline-block px-2.5 py-1 text-xs font-bold rounded-lg border shadow-sm ${col.color} ${col.bg} text-slate-700 dark:text-slate-300`}>
                                {col.title}
                              </span>
                            </td>
                            <td className="px-4 py-3 align-top text-xs text-slate-500 dark:text-slate-400">
                              {order.assigned_to && <div className="flex items-center gap-1 mb-1"><PenTool size={12}/> {order.mechanic_name || 'Operario'}</div>}
                              {order.metric_at_entry && <div>{t.metric}: {order.metric_at_entry}</div>}
                            </td>
                            <td className="px-4 py-3 align-top text-right">
                              {(order.status === 'DIAGNOSTICADO' || order.status === 'PRESUPUESTADO' || order.status === 'LISTO_PARA_ENTREGAR') && (
                                <button 
                                  onClick={() => {
                                     if (order.status === 'DIAGNOSTICADO') navigate(`/orders/${order.id}/process`);
                                     else if (order.status === 'PRESUPUESTADO') navigate(`/orders/${order.id}/budget`);
                                     else if (order.status === 'LISTO_PARA_ENTREGAR') setSelectedOrderToDeliver(order.id!);
                                  }}
                                  className="inline-flex items-center gap-1 text-sm font-bold text-primary-600 hover:text-primary-700 dark:text-primary-400 dark:hover:text-primary-300 bg-primary-50 dark:bg-primary-900/30 px-3 py-1.5 rounded-lg transition-colors"
                                >
                                  Gestionar <ChevronRight size={16}/>
                                </button>
                              )}
                            </td>
                          </tr>
                        )
                      })
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </div>

      <DoubleConfirmModal
        isOpen={!!selectedOrderToDeliver}
        onClose={() => setSelectedOrderToDeliver(null)}
        onConfirm={handleDeliver}
      />
    </div>
  );
}
