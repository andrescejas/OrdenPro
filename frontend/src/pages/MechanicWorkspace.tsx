import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { collection, query, where, onSnapshot, doc, updateDoc } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { useAuth } from '../contexts/AuthContext';
import { WorkOrder } from '@tallerflow/shared';
import { Clock, ChevronRight } from 'lucide-react';

export function MechanicWorkspace() {
  const { tenantId, currentUser } = useAuth();
  const navigate = useNavigate();
  const [orders, setOrders] = useState<WorkOrder[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!tenantId) return;

    const q = query(
      collection(db, 'work_orders'),
      where('tenant_id', '==', tenantId),
      where('status', 'in', ['RECIBIDO', 'APROBADO', 'EN_REPARACION'])
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as WorkOrder[];
      // Ordenar localmente por fecha (los más viejos primero)
      data.sort((a, b) => new Date(a.created_at || 0).getTime() - new Date(b.created_at || 0).getTime());
      setOrders(data);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [tenantId]);

  const handleTakeOrder = async (orderId: string) => {
    if (!tenantId || !currentUser) return;
    try {
      const orderRef = doc(db, 'work_orders', orderId);
      // Asignar al operario actual
      await updateDoc(orderRef, {
        assigned_to: currentUser.uid,
        mechanic_name: currentUser.displayName || currentUser.email?.split('@')[0] || 'Operario',
        updated_at: new Date().toISOString()
      });
      // Navegar a la ficha de diagnóstico
      navigate(`/workspace/${orderId}`);
    } catch (error) {
      console.error("Error al tomar la orden:", error);
    }
  };

  if (loading) {
    return <div className="p-8 text-center text-slate-500">Cargando cola de trabajo...</div>;
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="mb-8 text-center">
        <h1 className="text-2xl font-black text-slate-900 dark:text-white">Cola de Trabajo</h1>
        <p className="text-slate-500 dark:text-slate-400 mt-2">Selecciona una orden para comenzar a trabajar</p>
      </div>

      {orders.length === 0 ? (
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-12 text-center border border-slate-200 dark:border-slate-700 shadow-sm">
          <div className="w-16 h-16 bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 rounded-full flex items-center justify-center mx-auto mb-4">
            <Clock size={32} />
          </div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2">¡Todo al día!</h2>
          <p className="text-slate-500 dark:text-slate-400">No hay órdenes pendientes en la cola.</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {orders.map((order) => (
            <button
              key={order.id}
              onClick={() => handleTakeOrder(order.id!)}
              className={`text-left w-full p-5 rounded-2xl border shadow-sm transition-all group flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative overflow-hidden ${
                order.is_paused 
                  ? 'bg-yellow-50/50 dark:bg-yellow-900/10 border-yellow-200/50 dark:border-yellow-700/30 opacity-75 grayscale-[30%]'
                  : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-primary-500 dark:hover:border-primary-500 hover:shadow-md'
              }`}
            >
              {order.is_paused && (
                <div className="absolute top-0 right-0 w-16 h-16 pointer-events-none overflow-hidden">
                  <div className="absolute top-4 -right-6 w-24 text-[10px] font-bold text-center text-yellow-800 dark:text-yellow-100 bg-yellow-300 dark:bg-yellow-600 uppercase tracking-widest transform rotate-45 shadow-sm">
                    Pausada
                  </div>
                </div>
              )}
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="px-2.5 py-1 bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400 text-xs font-bold rounded-lg uppercase tracking-wider">
                    {order.status}
                  </span>
                  <span className="text-xs text-slate-400 font-medium">
                    {new Date(order.created_at || '').toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1">{order.title}</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 line-clamp-2">
                  {order.description || 'Sin notas adicionales.'}
                </p>
              </div>

              <div className="flex items-center justify-end sm:justify-start gap-2 text-primary-600 dark:text-primary-400 mt-2 sm:mt-0 opacity-80 group-hover:opacity-100 transition-opacity">
                <span className="text-sm font-bold">Abrir</span>
                <ChevronRight size={20} />
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
