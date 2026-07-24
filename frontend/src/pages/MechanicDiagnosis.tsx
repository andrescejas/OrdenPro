import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { db, functions } from '../../lib/firebase';
import { httpsCallable } from 'firebase/functions';
import { useAuth } from '../contexts/AuthContext';
import { useTenant } from '../contexts/TenantContext';
import { WorkOrder, Asset } from '@tallerflow/shared';
import { Mic, MicOff, Save, ArrowLeft, AlertCircle } from 'lucide-react';

export function MechanicDiagnosis() {
  const { id } = useParams();
  const { tenantId } = useAuth();
  const { t } = useTenant();
  const navigate = useNavigate();

  const [order, setOrder] = useState<WorkOrder | null>(null);
  const [asset, setAsset] = useState<Asset | null>(null);
  const [loading, setLoading] = useState(true);
  
  // Estado para el dictado por voz
  const [diagnosis, setDiagnosis] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [speechError, setSpeechError] = useState('');

  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    if (!id || !tenantId) return;

    const loadOrder = async () => {
      try {
        const orderRef = doc(db, 'work_orders', id);
        const orderSnap = await getDoc(orderRef);
        if (orderSnap.exists()) {
          const data = { id: orderSnap.id, ...orderSnap.data() } as WorkOrder;
          setOrder(data);
          
          if (data.asset_id) {
            const assetSnap = await getDoc(doc(db, 'assets', data.asset_id));
            if (assetSnap.exists()) {
              setAsset({ id: assetSnap.id, ...assetSnap.data() } as Asset);
            }
          }
        } else {
          navigate('/workspace');
        }
      } catch (error) {
        console.error("Error loading order:", error);
      } finally {
        setLoading(false);
      }
    };

    loadOrder();

    // Setup Web Speech API
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = true;
      recognitionRef.current.interimResults = true;
      recognitionRef.current.lang = 'es-ES'; // Podría configurarse por tenant

      recognitionRef.current.onresult = (event: any) => {
        let finalTranscript = '';
        let interimTranscript = '';
        
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript;
          } else {
            interimTranscript += event.results[i][0].transcript;
          }
        }
        
        if (finalTranscript) {
          setDiagnosis(prev => prev + (prev ? ' ' : '') + finalTranscript);
        }
      };

      recognitionRef.current.onerror = (event: any) => {
        console.error("Speech recognition error", event.error);
        if (event.error !== 'no-speech') {
          setSpeechError('Error en el micrófono: ' + event.error);
          setIsListening(false);
        }
      };

      recognitionRef.current.onend = () => {
        setIsListening(false);
      };
    } else {
      setSpeechError('Tu navegador no soporta dictado por voz.');
    }

    return () => {
      if (recognitionRef.current && isListening) {
        recognitionRef.current.stop();
      }
    };
  }, [id, tenantId, navigate]);

  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
    } else {
      setSpeechError('');
      try {
        recognitionRef.current?.start();
        setIsListening(true);
      } catch (e) {
        console.error("Error al iniciar micrófono", e);
      }
    }
  };

  const handleSaveDiagnosis = async () => {
    if (!order || !diagnosis.trim()) return;

    setIsSaving(true);
    try {
      const orderRef = doc(db, 'work_orders', order.id!);
      await updateDoc(orderRef, {
        status: 'DIAGNOSTICADO',
        raw_diagnosis: diagnosis.trim(), // FR-30: Se guarda el texto crudo del operario
        updated_at: new Date().toISOString()
      });
      navigate('/workspace');
    } catch (error) {
      console.error("Error guardando el diagnóstico:", error);
      setIsSaving(false);
    }
  };

  const handleStartWork = async () => {
    if (!order) return;
    setIsSaving(true);
    try {
      const startWorkOrderFn = httpsCallable(functions, 'startWorkOrder');
      await startWorkOrderFn({ workOrderId: order.id });
      
      setOrder(prev => prev ? { ...prev, status: 'EN_REPARACION' } : prev);
      setIsSaving(false);
    } catch (error) {
      console.error("Error starting work:", error);
      setIsSaving(false);
    }
  };

  const handleTogglePause = async () => {
    if (!order) return;
    setIsSaving(true);
    try {
      const toggleWorkOrderPauseFn = httpsCallable(functions, 'toggleWorkOrderPause');
      const newPauseState = !order.is_paused;
      await toggleWorkOrderPauseFn({ workOrderId: order.id, isPaused: newPauseState });
      
      setOrder(prev => prev ? { ...prev, is_paused: newPauseState } : prev);
      setIsSaving(false);
    } catch (error) {
      console.error("Error toggling pause:", error);
      setIsSaving(false);
    }
  };

  const handleFinishWork = async () => {
    if (!order) return;
    setIsSaving(true);
    try {
      const finishWorkOrderFn = httpsCallable(functions, 'finishWorkOrder');
      await finishWorkOrderFn({ workOrderId: order.id });
      
      // Update local state (though we are navigating away, good for consistency if it takes a moment)
      setOrder(prev => prev ? { ...prev, status: 'LISTO_PARA_ENTREGAR' } : prev);
      setIsSaving(false);
      navigate('/workspace');
    } catch (error) {
      console.error("Error finishing work:", error);
      setIsSaving(false);
    }
  };

  const handleReleaseOrder = async () => {
    if (!order) return;
    
    if (!window.confirm("¿Estás seguro de que quieres soltar esta orden y devolverla a la cola?")) {
      return;
    }

    setIsSaving(true);
    try {
      const orderRef = doc(db, 'work_orders', order.id!);
      // Remove assignment fields
      await updateDoc(orderRef, {
        assigned_to: null,
        mechanic_name: null,
        updated_at: new Date().toISOString()
      });
      navigate('/workspace');
    } catch (error) {
      console.error("Error al soltar la orden:", error);
      setIsSaving(false);
    }
  };

  if (loading) {
    return <div className="p-8 text-center text-slate-500">Cargando orden...</div>;
  }

  if (!order) return null;

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-20 font-sans">
      
      {/* Header Mobile-friendly */}
      <div className="flex items-center justify-between mb-4">
        <button 
          onClick={() => navigate('/workspace')}
          className="flex items-center gap-2 text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors"
        >
          <ArrowLeft size={20} />
          <span className="font-bold">Volver</span>
        </button>

        <button 
          onClick={handleReleaseOrder}
          disabled={isSaving}
          className="text-sm font-bold text-red-500 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 transition-colors disabled:opacity-50"
        >
          Soltar Orden
        </button>
      </div>

      {/* Info Card */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 p-6">
        <h1 className="text-2xl font-black text-slate-900 dark:text-white mb-2">{order.title}</h1>
        {asset && (
          <p className="text-primary-600 dark:text-primary-400 font-bold mb-4">
            {t.identifier}: {asset.identifier}
          </p>
        )}
        <div className="bg-slate-50 dark:bg-slate-900/50 p-4 rounded-xl border border-slate-200 dark:border-slate-700">
          <p className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-1">Motivo de Ingreso / Notas:</p>
          <p className="text-slate-800 dark:text-slate-200">{order.description || 'Sin notas.'}</p>
        </div>
      </div>

      {/* Context-aware action card based on status */}
      {order.status === 'RECIBIDO' && (
        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 p-6 flex flex-col gap-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">Diagnóstico Técnico</h2>
            <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Dicta o escribe los hallazgos para enviar a la oficina.</p>
          </div>

          {speechError && (
            <div className="flex items-center gap-2 text-red-600 bg-red-50 p-3 rounded-lg text-sm">
              <AlertCircle size={16} />
              {speechError}
            </div>
          )}

          <div className="relative">
            <textarea
              value={diagnosis}
              onChange={(e) => setDiagnosis(e.target.value)}
              placeholder="Ej: Se encontró desgaste prematuro en..."
              className="w-full h-48 p-4 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-600 rounded-xl focus:ring-2 focus:ring-primary-500 focus:outline-none text-slate-900 dark:text-white resize-none"
            />
            <button
              onClick={toggleListening}
              className={`absolute bottom-4 right-4 p-4 rounded-full shadow-lg flex items-center justify-center transition-all ${
                isListening 
                  ? 'bg-red-500 hover:bg-red-600 text-white animate-pulse' 
                  : 'bg-primary-600 hover:bg-primary-700 text-white'
              }`}
            >
              {isListening ? <MicOff size={24} /> : <Mic size={24} />}
            </button>
          </div>

          <button
            onClick={handleSaveDiagnosis}
            disabled={isSaving || !diagnosis.trim()}
            className="w-full py-4 mt-4 bg-slate-900 hover:bg-slate-800 dark:bg-primary-600 dark:hover:bg-primary-700 text-white font-bold rounded-xl shadow-sm transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {isSaving ? 'Guardando...' : (
              <>
                <Save size={20} />
                Confirmar y Enviar a Oficina
              </>
            )}
          </button>
        </div>
      )}

      {order.status === 'APROBADO' && (
        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 p-6 text-center">
          <div className="mb-6">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">Presupuesto Aprobado</h2>
            <p className="text-slate-500 dark:text-slate-400 mt-2">Puedes comenzar con la reparación.</p>
          </div>
          <button
            onClick={handleStartWork}
            disabled={isSaving}
            className="w-full py-4 bg-green-600 hover:bg-green-700 text-white font-bold rounded-xl shadow-sm transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {isSaving ? 'Iniciando...' : 'Iniciar Trabajo'}
          </button>
        </div>
      )}

      {order.status === 'EN_REPARACION' && (
        <div className={`rounded-2xl shadow-sm border p-6 text-center transition-all ${order.is_paused ? 'bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-700/50' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700'}`}>
          <div className="mb-6">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              {order.is_paused ? 'Trabajo Pausado' : 'En Reparación'}
            </h2>
            <p className="text-slate-500 dark:text-slate-400 mt-2">
              {order.is_paused ? 'El trabajo está detenido actualmente.' : 'El trabajo está en curso.'}
            </p>
          </div>
          
          <div className="flex flex-col gap-3">
            <button
              onClick={handleTogglePause}
              disabled={isSaving}
              className={`w-full py-4 font-bold rounded-xl shadow-sm transition-colors flex items-center justify-center gap-2 disabled:opacity-50 ${
                order.is_paused 
                  ? 'bg-primary-600 hover:bg-primary-700 text-white' 
                  : 'bg-yellow-500 hover:bg-yellow-600 text-white'
              }`}
            >
              {isSaving ? 'Actualizando...' : (order.is_paused ? 'Reanudar Trabajo' : 'Pausar Trabajo')}
            </button>
            
            <button
              onClick={handleFinishWork}
              disabled={isSaving || order.is_paused}
              className="w-full py-4 bg-slate-900 hover:bg-slate-800 dark:bg-slate-700 dark:hover:bg-slate-600 text-white font-bold rounded-xl shadow-sm transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {isSaving ? 'Guardando...' : 'Finalizar Trabajo'}
            </button>
          </div>
        </div>
      )}


    </div>
  );
}
