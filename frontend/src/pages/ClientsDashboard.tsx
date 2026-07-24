import { useState, useEffect } from 'react';
import { Search, Plus, User, ChevronRight, Trash2 } from 'lucide-react';
import { Client, Asset } from '@tallerflow/shared';
import { Link } from 'react-router-dom';
import { collection, onSnapshot, query, where, addDoc, deleteDoc, doc } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { useAuth } from '../contexts/AuthContext';
import { useTenant } from '../contexts/TenantContext';
import { CreateClientModal } from '../components/CreateClientModal';

export function ClientsDashboard() {
  const { tenantId } = useAuth();
  const { t } = useTenant();
  const [clients, setClients] = useState<Client[]>([]);
  const [assets, setAssets] = useState<Asset[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    if (!tenantId) return;

    // Listen to Clients
    const qClients = query(collection(db, 'clients'), where('tenant_id', '==', tenantId));
    const unsubClients = onSnapshot(qClients, (snapshot) => {
      const clientsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Client[];
      setClients(clientsData);
    });

    // Listen to Assets
    const qAssets = query(collection(db, 'assets'), where('tenant_id', '==', tenantId));
    const unsubAssets = onSnapshot(qAssets, (snapshot) => {
      const assetsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Asset[];
      setAssets(assetsData);
    });

    return () => {
      unsubClients();
      unsubAssets();
    };
  }, [tenantId]);

  const handleSaveClientAndAsset = async (clientData: any, assetData?: any) => {
    if (!tenantId) throw new Error("No tenant ID");

    const newClient = { ...clientData, tenant_id: tenantId };
    const docRef = await addDoc(collection(db, 'clients'), newClient);

    if (assetData) {
      const newAsset = { ...assetData, tenant_id: tenantId, client_id: docRef.id, lastMetric: 0 };
      await addDoc(collection(db, 'assets'), newAsset);
    }

    setIsModalOpen(false);
  };

  const handleDeleteClient = async (clientId: string, clientName: string, clientAssets: Asset[]) => {
    if (!window.confirm(`¿Estás seguro que deseas eliminar al cliente ${clientName}? Esta acción también eliminará sus ${clientAssets.length} ${t.asset.plural.toLowerCase()} asociados y es irreversible.`)) {
      return;
    }
    
    try {
      // 1. Delete associated assets
      for (const asset of clientAssets) {
        if (asset.id) {
          await deleteDoc(doc(db, 'assets', asset.id));
        }
      }
      // 2. Delete the client
      await deleteDoc(doc(db, 'clients', clientId));
    } catch (error) {
      console.error("Error al eliminar cliente:", error);
      alert("Ocurrió un error al eliminar el cliente. Inténtalo de nuevo.");
    }
  };

  const filteredClients = clients.filter(client => {
    const matchesClient = client.fullName.toLowerCase().includes(searchTerm.toLowerCase());
    const clientAssets = assets.filter(a => a.client_id === client.id);
    const matchesAsset = clientAssets.some(a => a.identifier.toLowerCase().includes(searchTerm.toLowerCase()));
    return matchesClient || matchesAsset;
  });

  return (
    <div className="max-w-6xl mx-auto space-y-6 font-sans pb-20">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Directorio de Clientes</h2>
          <p className="text-slate-600 dark:text-slate-400 mt-1">Gestiona clientes y sus {t.asset.plural.toLowerCase()} asociados.</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="flex items-center justify-center gap-2 bg-primary-600 hover:bg-primary-700 text-white px-4 py-2.5 rounded-lg shadow-sm transition-colors font-medium"
        >
          <Plus size={20} />
          <span>Nuevo Cliente</span>
        </button>
      </div>

      {/* Search */}
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <Search className="h-5 w-5 text-slate-400" />
        </div>
        <input
          type="text"
          className="block w-full pl-10 pr-3 py-3 border border-slate-300 dark:border-slate-700 rounded-xl leading-5 bg-white dark:bg-slate-800 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-primary-500 sm:text-sm text-slate-900 dark:text-white transition-colors"
          placeholder={`Buscar por nombre, empresa o ${t.identifier.toLowerCase()}...`}
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {/* Tabla de Clientes */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-900/50 border-b border-slate-200 dark:border-slate-700">
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Cliente</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Contacto</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">{t.asset.plural} Asociados</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-700/50">
              {filteredClients.map(client => {
                const clientAssets = assets.filter(a => a.client_id === client.id);

                return (
                  <tr key={client.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/50 transition-colors group">
                    
                    {/* Cliente Info */}
                    <td className="px-6 py-4 align-top">
                      <div className="flex items-center justify-between gap-3 w-full">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-primary-100 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 rounded-xl flex items-center justify-center shrink-0 font-bold text-lg shadow-sm">
                            {client.fullName.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <div className="font-bold text-slate-900 dark:text-white text-base">
                              {client.fullName}
                            </div>
                          </div>
                        </div>
                        
                        <button
                          onClick={() => handleDeleteClient(client.id!, client.fullName, clientAssets)}
                          className="opacity-0 group-hover:opacity-100 p-2 text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition-all"
                          title="Eliminar Cliente"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>

                    {/* Contacto Info */}
                    <td className="px-6 py-4 align-top">
                      <div className="space-y-1.5">
                        <div className="text-sm text-slate-600 dark:text-slate-300 flex items-center gap-2">
                          <User size={14} className="text-slate-400" />
                          <span>{client.email || <span className="italic text-slate-400">Sin email</span>}</span>
                        </div>
                        <div className="text-sm text-slate-600 dark:text-slate-300 flex items-center gap-2">
                          <span className="w-[14px] flex justify-center text-slate-400 text-xs">📞</span>
                          <span>{client.phone || <span className="italic text-slate-400">Sin teléfono</span>}</span>
                        </div>
                      </div>
                    </td>

                    {/* Activos Asociados */}
                    <td className="px-6 py-4 align-top">
                      {clientAssets.length > 0 ? (
                        <div className="flex flex-wrap gap-2">
                          {clientAssets.map(asset => (
                            <Link 
                              key={asset.id} 
                              to={`/assets/${asset.id}`}
                              className="inline-flex items-center gap-2 px-3 py-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-600 hover:border-primary-400 dark:hover:border-primary-500 rounded-lg shadow-sm hover:shadow transition-all group/asset"
                            >
                              <span className="font-mono text-xs font-bold text-slate-700 dark:text-slate-300">
                                {asset.identifier}
                              </span>
                              <span className="text-xs text-slate-500 dark:text-slate-400 truncate max-w-[100px]">
                                {asset.brand} {asset.model}
                              </span>
                              <ChevronRight size={14} className="text-slate-300 group-hover/asset:text-primary-500 transition-colors" />
                            </Link>
                          ))}
                        </div>
                      ) : (
                        <span className="text-sm italic text-slate-400">Sin {t.asset.plural.toLowerCase()}</span>
                      )}
                    </td>

                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {filteredClients.length === 0 && (
        <div className="text-center py-16 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
          <User size={48} className="mx-auto text-slate-300 dark:text-slate-600 mb-4" />
          <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">No se encontraron clientes</h3>
          <p className="text-slate-500">Prueba con otro término de búsqueda o registra uno nuevo.</p>
        </div>
      )}

      {isModalOpen && (
        <CreateClientModal 
          onClose={() => setIsModalOpen(false)}
          onSave={handleSaveClientAndAsset}
        />
      )}
    </div>
  );
}
