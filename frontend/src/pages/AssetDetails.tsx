import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Wrench, Clock, ShieldCheck, PenTool } from 'lucide-react';
import { Asset, Client, WorkOrder } from '@tallerflow/shared';
import { CreateWorkOrderModal } from '../components/CreateWorkOrderModal';
import { EditClientModal } from '../components/EditClientModal';
import { doc, getDoc, collection, query, where, orderBy, onSnapshot, addDoc, updateDoc } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { useAuth } from '../contexts/AuthContext';
import { useTenant } from '../contexts/TenantContext';

export function AssetDetails() {
  const { id } = useParams();
  const { tenantId } = useAuth();
  const { t } = useTenant();
  const navigate = useNavigate();
  
  const [asset, setAsset] = useState<Asset | null>(null);
  const [client, setClient] = useState<Client | null>(null);
  const [history, setHistory] = useState<WorkOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditClientModalOpen, setIsEditClientModalOpen] = useState(false);

  useEffect(() => {
    if (!id || !tenantId) return;

    let unsubHistory: () => void;

    const loadData = async () => {
      try {
        // Fetch Asset
        const assetRef = doc(db, 'assets', id);
        const assetSnap = await getDoc(assetRef);
        
        if (!assetSnap.exists()) {
          console.error("Asset no encontrado");
          navigate('/clients');
          return;
        }
        
        const assetData = { id: assetSnap.id, ...assetSnap.data() } as Asset;
        setAsset(assetData);

        // Fetch Client
        if (assetData.client_id) {
          const clientRef = doc(db, 'clients', assetData.client_id);
          const clientSnap = await getDoc(clientRef);
          if (clientSnap.exists()) {
            setClient({ id: clientSnap.id, ...clientSnap.data() } as Client);
          }
        }

        // Subscribe to Work Orders History
        const qOrders = query(
          collection(db, 'work_orders'),
          where('asset_id', '==', id),
          orderBy('created_at', 'desc')
        );

        unsubHistory = onSnapshot(qOrders, (snapshot) => {
          const ordersData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as WorkOrder[];
          setHistory(ordersData);
        });

      } catch (error) {
        console.error("Error cargando ficha:", error);
      } finally {
        setLoading(false);
      }
    };

    loadData();

    return () => {
      if (unsubHistory) unsubHistory();
    };
  }, [id, tenantId, navigate]);

  const handleSaveOrder = async (metric: number, title: string, description: string) => {
    if (!tenantId || !asset) return;

    try {
      // 1. Create Work Order
      const newOrder = {
        tenant_id: tenantId,
        asset_id: asset.id,
        status: 'RECIBIDO',
        title,
        description,
        metric_at_entry: metric,
        created_at: new Date().toISOString(),
      };
      await addDoc(collection(db, 'work_orders'), newOrder);

      // 2. Update Asset lastMetric
      const assetRef = doc(db, 'assets', asset.id!);
      await updateDoc(assetRef, {
        lastMetric: metric
      });

      // Update local state metric just in case (though it might re-fetch/listen in future if we hook it to onSnapshot)
      setAsset(prev => prev ? { ...prev, lastMetric: metric } : prev);

      setIsModalOpen(false);
    } catch (error) {
      console.error("Error guardando la orden:", error);
      throw error;
    }
  };

  const handleEditClient = async (clientId: string, clientData: Partial<Client>) => {
    try {
      const clientRef = doc(db, 'clients', clientId);
      await updateDoc(clientRef, clientData);
      setClient(prev => prev ? { ...prev, ...clientData } : prev);
      setIsEditClientModalOpen(false);
    } catch (error) {
      console.error("Error actualizando cliente:", error);
      throw error;
    }
  };

  if (loading) {
    return <div className="p-8 text-center text-slate-500">Cargando ficha de {t.asset.singular.toLowerCase()}...</div>;
  }

  if (!asset) return null;

  return (
    <div className="max-w-5xl mx-auto space-y-6 font-sans pb-20">
      
      {/* Header (Back button) */}
      <div>
        <Link to="/clients" className="inline-flex items-center gap-2 text-sm font-bold text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors">
          <ArrowLeft size={16} />
          Volver al directorio
        </Link>
      </div>

      {/* Asset Hero Section */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden">
        
        {/* Color Banner */}
        <div className="h-24 bg-gradient-to-r from-slate-800 to-slate-700 dark:from-slate-900 dark:to-slate-800 relative">
          <div className="absolute -bottom-10 left-6">
            <div className="w-20 h-20 bg-white dark:bg-slate-800 rounded-xl border-4 border-white dark:border-slate-800 shadow-lg flex items-center justify-center">
              <Wrench size={32} className="text-slate-800 dark:text-slate-200" />
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="pt-12 px-6 pb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-black text-slate-900 dark:text-white uppercase tracking-tight">
              {asset.identifier}
            </h1>
            <p className="text-lg font-medium text-slate-500 dark:text-slate-400 mt-1">
              {asset.brand} {asset.model} {asset.year && `(${asset.year})`}
            </p>
          </div>

          <div className="flex gap-3">
            <button 
              onClick={() => client && setIsEditClientModalOpen(true)}
              className="px-4 py-2.5 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg shadow-sm text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
            >
              Editar Datos
            </button>
            <button 
              onClick={() => setIsModalOpen(true)}
              className="px-4 py-2.5 bg-primary-600 hover:bg-primary-700 border border-transparent rounded-lg shadow-sm text-sm font-semibold text-white transition-colors flex items-center gap-2"
            >
              <PenTool size={16} />
              Crear Orden de Trabajo
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Sidebar Info */}
        <div className="space-y-6">
          {/* Client Info Card */}
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 p-5">
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-4">Información del Cliente</h3>
            {client ? (
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-primary-100 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 rounded-lg flex items-center justify-center font-bold">
                    {client.fullName.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="font-bold text-slate-900 dark:text-white">{client.fullName}</p>
                    <p className="text-sm text-slate-500">{client.email || 'Sin email'}</p>
                  </div>
                </div>
                <div className="pt-3 border-t border-slate-100 dark:border-slate-700">
                  <p className="text-sm text-slate-600 dark:text-slate-400"><strong>Tel:</strong> {client.phone || '-'}</p>
                  <p className="text-sm text-slate-600 dark:text-slate-400"><strong>Doc:</strong> {client.documentId || '-'}</p>
                </div>
              </div>
            ) : (
              <p className="text-sm text-slate-500">Cargando datos del cliente...</p>
            )}
          </div>

          {/* Stats Card */}
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 p-5">
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-4">Métricas</h3>
            <div className="space-y-4">
              <div>
                <p className="text-sm text-slate-500">Último valor de {t.metric.toLowerCase()}</p>
                <p className="text-2xl font-black text-slate-900 dark:text-white mt-1">
                  {asset.lastMetric ? asset.lastMetric.toLocaleString() : 0}
                </p>
              </div>
              <div className="pt-3 border-t border-slate-100 dark:border-slate-700">
                <p className="text-sm text-slate-500">Total Órdenes</p>
                <p className="text-lg font-bold text-slate-900 dark:text-white mt-1">{history.length}</p>
              </div>
            </div>
          </div>
        </div>

        {/* History Timeline */}
        <div className="md:col-span-2">
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 p-6">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-6">Historial Inmutable</h3>
            
            {history.length === 0 ? (
              <div className="text-center py-12 text-slate-500 bg-slate-50 dark:bg-slate-900/50 rounded-xl border border-dashed border-slate-200 dark:border-slate-700">
                <Clock size={48} className="mx-auto text-slate-300 dark:text-slate-600 mb-4" />
                <p>Este {t.asset.singular.toLowerCase()} no tiene órdenes previas.</p>
              </div>
            ) : (
              <div className="space-y-8 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-slate-200 before:to-transparent dark:before:from-slate-700">
                {history.map((order) => (
                  <div key={order.id} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                    <div className="flex items-center justify-center w-10 h-10 rounded-full border-4 border-white dark:border-slate-800 bg-slate-200 dark:bg-slate-700 text-slate-500 dark:text-slate-400 shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2">
                      <ShieldCheck size={16} />
                    </div>
                    
                    <Link 
                      to={`/orders/${order.id}/budget`}
                      className="block w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-sm hover:border-primary-400 dark:hover:border-primary-600 transition-colors cursor-pointer"
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-bold text-slate-500">
                          {new Date((order.created_at as string) || '').toLocaleDateString()}
                        </span>
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 uppercase">
                          {t.metric}: {(order.metric_at_entry || 0).toLocaleString()}
                        </span>
                      </div>
                      <h4 className="font-bold text-slate-900 dark:text-white text-base mb-1">{order.title}</h4>
                      <p className="text-sm font-medium text-slate-500">Estado: {order.status}</p>
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

      </div>

      {isModalOpen && (
        <CreateWorkOrderModal
          assetId={asset.id!}
          assetIdentifier={asset.identifier}
          lastMetric={asset.lastMetric}
          onClose={() => setIsModalOpen(false)}
          onSave={handleSaveOrder}
        />
      )}

      {isEditClientModalOpen && client && (
        <EditClientModal
          client={client}
          onClose={() => setIsEditClientModalOpen(false)}
          onSave={handleEditClient}
        />
      )}
    </div>
  );
}
