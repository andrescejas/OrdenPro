import { useState, useEffect } from 'react';
import { Routes, Route, useNavigate } from 'react-router-dom';
import { AuthProvider } from './src/contexts/AuthContext';
import { TenantProvider, useTenant } from './src/contexts/TenantContext';
import { ProtectedRoute } from './src/components/ProtectedRoute';
import { DashboardLayout } from './src/layouts/DashboardLayout';
import { Login } from './src/pages/Login';
import { ForgotPassword } from './src/pages/ForgotPassword';
import { OrdersDashboard } from './src/pages/OrdersDashboard';
import { TeamSettings } from './src/pages/TeamSettings';
import { ClientsDashboard } from './src/pages/ClientsDashboard';
import { AssetDetails } from './src/pages/AssetDetails';
import { CatalogDashboard } from './src/pages/CatalogDashboard';
import { MechanicLayout } from './src/layouts/MechanicLayout';
import { MechanicWorkspace } from './src/pages/MechanicWorkspace';
import { MechanicDiagnosis } from './src/pages/MechanicDiagnosis';
import { ProcessDiagnosis } from './src/pages/ProcessDiagnosis';
import { BudgetOrder } from './src/pages/BudgetOrder';
import { Search, Wand2, Loader2 } from 'lucide-react';

import { collection, query, where, getDocs, addDoc, onSnapshot, doc, getDoc } from 'firebase/firestore';
import { httpsCallable } from 'firebase/functions';
import { db, functions } from './lib/firebase';
import { useAuth } from './src/contexts/AuthContext';
import { CreateClientModal } from './src/components/CreateClientModal';
import { WhatsAppDraftModal } from './src/components/WhatsAppDraftModal';

function DashboardCard({ title, value, highlight = false }: { title: string, value: string, highlight?: boolean }) {
  return (
    <div className={`p-6 rounded-xl border ${highlight ? 'border-primary-500 bg-primary-50 dark:bg-primary-500/10' : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800'} shadow-sm`}>
      <h3 className={`text-sm font-medium mb-1 ${highlight ? 'text-primary-600 dark:text-primary-400' : 'text-slate-500 dark:text-slate-400'}`}>{title}</h3>
      <p className={`text-3xl font-bold ${highlight ? 'text-primary-700 dark:text-primary-300' : 'text-slate-900 dark:text-white'}`}>{value}</p>
    </div>
  );
}

function HomeDashboard() {
  const { tenantId } = useAuth();
  const { t, industry } = useTenant();
  const [searchTerm, setSearchTerm] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const navigate = useNavigate();

  const [activeOrdersCount, setActiveOrdersCount] = useState<number | string>('...');
  const [alertsCount, setAlertsCount] = useState<number | string>('...');
  const [monthlyIncome, setMonthlyIncome] = useState<number | string>('$0');
  const [preventiveAlerts, setPreventiveAlerts] = useState<any[]>([]);
  const [generatingId, setGeneratingId] = useState<string | null>(null);
  const [draftModalState, setDraftModalState] = useState<{ isOpen: boolean; assetId: string; phone: string; message: string; } | null>(null);

  useEffect(() => {
    if (!tenantId) return;

    // 1. OTs Activas
    const activeOrdersQuery = query(
      collection(db, 'work_orders'),
      where('tenant_id', '==', tenantId),
      where('status', 'in', ['RECIBIDO', 'DIAGNOSTICADO', 'PRESUPUESTADO', 'APROBADO', 'EN_REPARACION', 'LISTO_PARA_ENTREGAR'])
    );

    const unsubscribeOrders = onSnapshot(activeOrdersQuery, (snapshot) => {
      setActiveOrdersCount(snapshot.size);
    }, (error) => {
      console.error("Error fetching active orders:", error);
      setActiveOrdersCount('-');
    });

    // 2. Alertas Preventivas (próximos 15 días)
    const now = new Date();
    const futureDate = new Date(now.getTime() + 15 * 24 * 60 * 60 * 1000);

    const alertsQuery = query(
      collection(db, 'assets'),
      where('tenant_id', '==', tenantId),
      where('nextServiceDate', '<=', futureDate.toISOString()),
      where('nextServiceDate', '>=', now.toISOString())
    );

    const unsubscribeAlerts = onSnapshot(alertsQuery, (snapshot) => {
      setAlertsCount(snapshot.size);
      const alerts = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setPreventiveAlerts(alerts);
    }, (error) => {
      console.error("Error fetching alerts:", error);
      setAlertsCount('-');
    });

    // 3. Ingresos del mes (Órdenes ENTREGADAS actualizadas este mes)
    const incomeQuery = query(
      collection(db, 'work_orders'),
      where('tenant_id', '==', tenantId),
      where('status', '==', 'ENTREGADO')
    );

    const unsubscribeIncome = onSnapshot(incomeQuery, (snapshot) => {
      let total = 0;
      const startOfMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString();
      
      snapshot.forEach(doc => {
        const data = doc.data();
        // Filtramos en memoria para evitar la necesidad de un índice compuesto en MVP
        if (data.updated_at && data.updated_at >= startOfMonth) {
          if (data.items && Array.isArray(data.items)) {
             total += data.items.reduce((sum: number, item: any) => sum + ((item.quantity || 0) * (item.unitPrice || 0)), 0);
          }
        }
      });
      
      setMonthlyIncome('$' + total.toLocaleString());
    }, (error) => {
      console.error("Error fetching income:", error);
      setMonthlyIncome('-');
    });

    return () => {
      unsubscribeOrders();
      unsubscribeAlerts();
      unsubscribeIncome();
    };
  }, [tenantId]);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchTerm.trim() || !tenantId) return;

    setIsSearching(true);
    const q = query(
      collection(db, 'assets'),
      where('tenant_id', '==', tenantId),
      where('identifier', '==', searchTerm.trim().toUpperCase())
    );

    try {
      const querySnapshot = await getDocs(q);
      if (!querySnapshot.empty) {
        // Encontramos el activo, ir a la ficha
        const assetId = querySnapshot.docs[0].id;
        navigate(`/assets/${assetId}`);
      } else {
        // No existe, abrir modal para crearlo
        setShowCreateModal(true);
      }
    } catch (error) {
      console.error("Error buscando activo:", error);
    } finally {
      setIsSearching(false);
    }
  };

  const handleMagicButton = async (asset: any) => {
    setGeneratingId(asset.id);
    try {
      let clientName = 'Cliente';
      let phone = '';
      
      // Obtener datos del cliente si tiene client_id
      if (asset.client_id) {
        const clientDoc = await getDoc(doc(db, 'clients', asset.client_id));
        if (clientDoc.exists()) {
          clientName = clientDoc.data().fullName || clientName;
          phone = clientDoc.data().phone || phone;
        }
      }

      // MOCK PARA DESARROLLO LOCAL (MVP)
      await new Promise(resolve => setTimeout(resolve, 2000));
      const mockText = `¡Hola ${clientName}! 👋 Somos de TallerFlow.\n\nTe escribimos porque el sistema nos indica que tu ${t.asset.singular.toLowerCase()} (${asset.identifier}) está próximo a requerir su mantenimiento preventivo.\n\n¿Te gustaría que agendemos un turno para la próxima semana y lo dejamos impecable? Quedamos a tu disposición. 🛠️`;

      setDraftModalState({
        isOpen: true,
        assetId: asset.id,
        phone: phone,
        message: mockText
      });
      
    } catch (error) {
      console.error("Error calling generateReminder:", error);
      alert("Ocurrió un error al intentar generar el mensaje.");
    } finally {
      setGeneratingId(null);
    }
  };

  const handleSaveClientAndAsset = async (clientData: any, assetData?: any) => {
    if (!tenantId) return;

    const newClient = { ...clientData, tenant_id: tenantId };
    const clientRef = await addDoc(collection(db, 'clients'), newClient);

    if (assetData) {
      const newAsset = { ...assetData, tenant_id: tenantId, client_id: clientRef.id, lastMetric: 0 };
      const assetRef = await addDoc(collection(db, 'assets'), newAsset);
      setShowCreateModal(false);
      navigate(`/assets/${assetRef.id}`);
    } else {
      setShowCreateModal(false);
      navigate('/clients');
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 font-sans">
      
      {/* Buscador Principal */}
      <div className="bg-white dark:bg-slate-800 p-8 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 text-center relative overflow-hidden">
         <div className="absolute inset-0 bg-gradient-to-r from-primary-600/5 to-blue-600/5 pointer-events-none"></div>
         <h2 className="text-3xl font-black mb-3 text-slate-900 dark:text-white relative z-10">¿Qué {t.asset.singular.toLowerCase()} ingresa?</h2>
         <p className="text-slate-500 dark:text-slate-400 mb-6 max-w-lg mx-auto relative z-10">Ingresa {t.identifier.toLowerCase()} o identificador para abrir su ficha o registrar uno nuevo.</p>
         
         <form onSubmit={handleSearch} className="max-w-2xl mx-auto relative flex items-center z-10">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Search className="h-6 w-6 text-slate-400" />
            </div>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value.toUpperCase())}
              disabled={isSearching}
              className="block w-full pl-12 pr-32 py-5 border-2 border-slate-200 dark:border-slate-600 rounded-xl leading-5 bg-slate-50 dark:bg-slate-900 placeholder-slate-400 focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 text-xl font-bold text-slate-900 dark:text-white uppercase transition-colors disabled:opacity-50"
              placeholder={`EJ: ${t.exampleIdentifier}`}
            />
            <button 
              type="submit" 
              disabled={isSearching}
              className="absolute right-2 px-6 py-3 bg-primary-600 hover:bg-primary-700 text-white font-bold rounded-lg transition-colors disabled:opacity-50"
            >
              {isSearching ? 'Buscando...' : 'Buscar'}
            </button>
         </form>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
         <DashboardCard title="Órdenes Activas" value={activeOrdersCount.toString()} />
         <DashboardCard title="Alertas Preventivas" value={alertsCount.toString()} highlight={alertsCount !== 0 && alertsCount !== '...'} />
         <DashboardCard title="Ingresos del Mes" value={monthlyIncome.toString()} />
      </div>

      <div className="mt-8">
        <h3 className="text-xl font-bold mb-4 text-slate-900 dark:text-white">Alertas Preventivas</h3>
        {preventiveAlerts.length > 0 ? (
          <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden">
            <ul className="divide-y divide-slate-200 dark:divide-slate-700">
              {preventiveAlerts.map((alert) => (
                <li key={alert.id} className="p-4 flex justify-between items-center hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors">
                  <div>
                    <p className="font-bold text-slate-900 dark:text-white text-lg">{alert.identifier}</p>
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                      Vencimiento: {new Date(alert.nextServiceDate).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    {alert.nextServiceReminderStatus === 'ENVIADO_MANUAL' ? (
                      <span className="px-3 py-1 bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-500 text-xs font-semibold rounded-full border border-green-200 dark:border-green-900">
                        CONTACTADO
                      </span>
                    ) : (
                      <span className="px-3 py-1 bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-500 text-xs font-semibold rounded-full border border-yellow-200 dark:border-yellow-900">
                        PENDIENTE
                      </span>
                    )}
                    
                    <button
                      onClick={() => handleMagicButton(alert)}
                      disabled={generatingId === alert.id}
                      className="flex items-center gap-2 px-3 py-1.5 bg-indigo-100 text-indigo-700 hover:bg-indigo-200 dark:bg-indigo-900/40 dark:text-indigo-400 dark:hover:bg-indigo-900/60 rounded-lg text-sm font-bold transition-colors disabled:opacity-50"
                      title="Redactar mensaje por IA"
                    >
                      {generatingId === alert.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Wand2 className="w-4 h-4" />}
                      IA
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-8 text-center border border-slate-200 dark:border-slate-700 border-dashed">
             <p className="text-slate-500 dark:text-slate-400">No hay alertas preventivas para los próximos 15 días.</p>
          </div>
        )}
      </div>

      {showCreateModal && (
        <CreateClientModal
          initialIdentifier={searchTerm.trim().toUpperCase()}
          onClose={() => setShowCreateModal(false)}
          onSave={handleSaveClientAndAsset}
        />
      )}

      {draftModalState && draftModalState.isOpen && (
        <WhatsAppDraftModal
          assetId={draftModalState.assetId}
          phoneNumber={draftModalState.phone}
          initialMessage={draftModalState.message}
          onClose={() => setDraftModalState(null)}
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <TenantProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          
          {/* Rutas Protegidas Oficina */}
          <Route path="/" element={
            <ProtectedRoute allowedRoles={['ADMIN', 'RECEPCION']}>
              <DashboardLayout>
                <HomeDashboard />
              </DashboardLayout>
            </ProtectedRoute>
          } />
          
          <Route path="/orders" element={
            <ProtectedRoute allowedRoles={['ADMIN', 'RECEPCION']}>
              <DashboardLayout>
                <OrdersDashboard />
              </DashboardLayout>
            </ProtectedRoute>
          } />
          
          <Route path="/orders/:id/process" element={
            <ProtectedRoute allowedRoles={['ADMIN', 'RECEPCION']}>
              <DashboardLayout>
                <ProcessDiagnosis />
              </DashboardLayout>
            </ProtectedRoute>
          } />

          <Route path="/orders/:id/budget" element={
            <ProtectedRoute allowedRoles={['ADMIN', 'RECEPCION']}>
              <DashboardLayout>
                <BudgetOrder />
              </DashboardLayout>
            </ProtectedRoute>
          } />
          
          <Route path="/clients" element={
            <ProtectedRoute allowedRoles={['ADMIN', 'RECEPCION']}>
              <DashboardLayout>
                <ClientsDashboard />
              </DashboardLayout>
            </ProtectedRoute>
          } />

          <Route path="/assets/:id" element={
            <ProtectedRoute allowedRoles={['ADMIN', 'RECEPCION']}>
              <DashboardLayout>
                <AssetDetails />
              </DashboardLayout>
            </ProtectedRoute>
          } />

          <Route path="/catalog" element={
            <ProtectedRoute allowedRoles={['ADMIN', 'RECEPCION']}>
              <DashboardLayout>
                <CatalogDashboard />
              </DashboardLayout>
            </ProtectedRoute>
          } />
          
          <Route path="/settings" element={
            <ProtectedRoute allowedRoles={['ADMIN']}>
              <DashboardLayout>
                <TeamSettings />
              </DashboardLayout>
            </ProtectedRoute>
          } />

          {/* Rutas Protegidas Operario */}
          <Route path="/workspace" element={
            <ProtectedRoute allowedRoles={['OPERARIO']}>
              <MechanicLayout>
                <MechanicWorkspace />
              </MechanicLayout>
            </ProtectedRoute>
          } />

          <Route path="/workspace/:id" element={
            <ProtectedRoute allowedRoles={['OPERARIO']}>
              <MechanicLayout>
                <MechanicDiagnosis />
              </MechanicLayout>
            </ProtectedRoute>
          } />
          
          <Route path="*" element={<div className="p-4 text-slate-500">Página no encontrada</div>} />
        </Routes>
      </TenantProvider>
    </AuthProvider>
  );
}
