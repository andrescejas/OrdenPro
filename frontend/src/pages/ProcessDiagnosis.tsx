import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { useAuth } from '../contexts/AuthContext';
import { useTenant } from '../contexts/TenantContext';
import { WorkOrder, Asset, TenantIndustryEnum } from '@tallerflow/shared';
import { ArrowLeft, Sparkles, Save, AlertCircle } from 'lucide-react';
import { getFunctions, httpsCallable } from 'firebase/functions';

export function ProcessDiagnosis() {
  const { id } = useParams();
  const { tenantId } = useAuth();
  const { tenant, t } = useTenant();
  const navigate = useNavigate();

  const [order, setOrder] = useState<WorkOrder | null>(null);
  const [asset, setAsset] = useState<Asset | null>(null);
  const [loading, setLoading] = useState(true);
  
  const [formalDiagnosis, setFormalDiagnosis] = useState('');
  const [isTranslating, setIsTranslating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id || !tenantId) return;

    const loadOrder = async () => {
      try {
        const orderRef = doc(db, 'work_orders', id);
        const orderSnap = await getDoc(orderRef);
        if (orderSnap.exists()) {
          const data = { id: orderSnap.id, ...orderSnap.data() } as WorkOrder & { raw_diagnosis?: string, formal_diagnosis?: string };
          setOrder(data);
          
          if (data.formal_diagnosis) {
            setFormalDiagnosis(data.formal_diagnosis);
          }
          
          if (data.asset_id) {
            const assetSnap = await getDoc(doc(db, 'assets', data.asset_id));
            if (assetSnap.exists()) {
              setAsset({ id: assetSnap.id, ...assetSnap.data() } as Asset);
            }
          }
        } else {
          navigate('/orders');
        }
      } catch (err) {
        console.error("Error loading order:", err);
      } finally {
        setLoading(false);
      }
    };

    loadOrder();
  }, [id, tenantId, navigate]);

  const handleTranslate = async () => {
    if (!order || !(order as any).raw_diagnosis) return;
    
    setIsTranslating(true);
    setError('');
    
    try {
      // MOCK PARA DESARROLLO LOCAL (MVP)
      // Simulamos latencia de red de 2 segundos para ver la interfaz de carga
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const mockText = `Tras la revisión técnica del ${t.asset.singular.toLowerCase()} con identificador ${asset?.identifier || ''}, se procedió a realizar un análisis completo según lo indicado por el operario.\n\nDiagnóstico Técnico:\n${(order as any).raw_diagnosis}\n\nEl sistema se encuentra ahora bajo los parámetros recomendados, garantizando mayor seguridad y eficiencia.`;
      
      setFormalDiagnosis(mockText);
    } catch (err: any) {
      console.error("Translation Error:", err);
      setError('Error de conexión con el servicio de Inteligencia Artificial.');
      setFormalDiagnosis(`[PENDIENTE DE REVISIÓN MANUAL]\n\n${(order as any).raw_diagnosis}`);
    } finally {
      setIsTranslating(false);
    }
  };

  const handleSave = async () => {
    if (!order || !formalDiagnosis.trim()) return;

    setIsSaving(true);
    try {
      const orderRef = doc(db, 'work_orders', order.id!);
      await updateDoc(orderRef, {
        formal_diagnosis: formalDiagnosis.trim(),
        status: 'PRESUPUESTADO', // Transiciona a PRESUPUESTADO
        updated_at: new Date().toISOString()
      });
      navigate('/orders');
    } catch (err) {
      console.error("Error guardando:", err);
      setError('No se pudo guardar la orden.');
      setIsSaving(false);
    }
  };

  if (loading) {
    return <div className="p-8 text-center text-slate-500">Cargando datos...</div>;
  }

  if (!order) return null;

  const isClosed = ['LISTO_PARA_ENTREGAR', 'ENTREGADO', 'CANCELADO'].includes(order.status);
  const rawDiagnosis = (order as any).raw_diagnosis || 'El operario no dejó notas en bruto.';

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-20 font-sans">
      
      <button 
        onClick={() => navigate('/orders')}
        className="flex items-center gap-2 text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors"
      >
        <ArrowLeft size={20} />
        <span className="font-bold">Volver al Tablero</span>
      </button>

      <div className="flex flex-col md:flex-row gap-6">
        {/* Columna Izquierda: Datos Originales */}
        <div className="flex-1 space-y-6">
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 p-6">
            <div className="flex items-start justify-between mb-2">
              <h1 className="text-xl font-black text-slate-900 dark:text-white">{order.title}</h1>
              {isClosed && (
                <span className="px-2 py-1 bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300 text-xs font-bold rounded uppercase tracking-wider">
                  Solo Lectura
                </span>
              )}
            </div>
            {asset && (
              <p className="text-primary-600 dark:text-primary-400 font-bold mb-4">
                {t.identifier}: {asset.identifier}
              </p>
            )}
            
            <h3 className="font-bold text-slate-700 dark:text-slate-300 mb-2 mt-6">Diagnóstico del Operario:</h3>
            <div className="bg-slate-50 dark:bg-slate-900/50 p-4 rounded-xl border border-slate-200 dark:border-slate-700 h-64 overflow-y-auto">
              <p className="text-slate-600 dark:text-slate-400 whitespace-pre-wrap font-mono text-sm">
                {rawDiagnosis}
              </p>
            </div>
            
            {!isClosed && (
              <button
                onClick={handleTranslate}
                disabled={isTranslating}
                className="w-full mt-6 py-4 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white font-bold rounded-xl shadow-sm transition-all flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {isTranslating ? (
                  'Procesando con Gemini...'
                ) : (
                  <>
                    <Sparkles size={20} />
                    Formalizar con IA
                  </>
                )}
              </button>
            )}
          </div>
        </div>

        {/* Columna Derecha: Traducción y Edición */}
        <div className="flex-1 space-y-6">
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-primary-200 dark:border-primary-900/50 p-6 flex flex-col h-full">
            <h3 className="font-bold text-slate-900 dark:text-white mb-2 flex items-center gap-2">
              <Sparkles className="text-primary-500" size={18} />
              Diagnóstico Formalizado
            </h3>
            <p className="text-sm text-slate-500 mb-4">
              Revisa y edita el texto generado por la IA antes de confirmar. Este es el texto que verá el cliente.
            </p>

            {error && (
              <div className="mb-4 flex items-center gap-2 text-red-600 bg-red-50 p-3 rounded-lg text-sm">
                <AlertCircle size={16} />
                {error}
              </div>
            )}

            <textarea
              value={formalDiagnosis}
              onChange={(e) => setFormalDiagnosis(e.target.value)}
              disabled={isClosed}
              placeholder="El diagnóstico formalizado aparecerá aquí..."
              className={`flex-1 min-h-[250px] w-full p-4 bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 focus:outline-none text-slate-900 dark:text-white resize-none ${isClosed ? 'opacity-70 cursor-not-allowed' : ''}`}
            />

            {!isClosed && (
              <button
                onClick={handleSave}
                disabled={isSaving || !formalDiagnosis.trim()}
                className="w-full py-4 mt-6 bg-slate-900 hover:bg-slate-800 dark:bg-primary-600 dark:hover:bg-primary-700 text-white font-bold rounded-xl shadow-sm transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {isSaving ? 'Guardando...' : (
                  <>
                    <Save size={20} />
                    Guardar y Continuar
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
