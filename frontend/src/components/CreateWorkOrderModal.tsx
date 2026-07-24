import { useState } from 'react';
import { X, Save, AlertCircle } from 'lucide-react';
import { useTenant } from '../contexts/TenantContext';

interface CreateWorkOrderModalProps {
  assetId: string;
  assetIdentifier: string;
  lastMetric?: number;
  onClose: () => void;
  onSave: (metric: number, title: string, description: string) => void;
}

export function CreateWorkOrderModal({ assetIdentifier, lastMetric = 0, onClose, onSave }: CreateWorkOrderModalProps) {
  const { t } = useTenant();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [metric, setMetric] = useState<number | ''>('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!title.trim()) {
      setError('El título de la orden es obligatorio.');
      return;
    }

    if (metric === '' || typeof metric !== 'number') {
      setError(`Debes ingresar el valor actual de ${t.metric.toLowerCase()} del ${t.asset.singular.toLowerCase()}.`);
      return;
    }

    if (metric < lastMetric) {
      setError(`El valor ingresado (${metric}) no puede ser menor al del último registro histórico (${lastMetric}).`);
      return;
    }

    onSave(metric, title, description);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl w-full max-w-lg overflow-hidden flex flex-col font-sans border border-slate-200 dark:border-slate-700 animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">Nueva Orden de Trabajo</h2>
            <p className="text-sm text-slate-500">{t.asset.singular}: <strong className="text-slate-700 dark:text-slate-300">{assetIdentifier}</strong></p>
          </div>
          <button 
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto">
          {error && (
            <div className="mb-6 p-4 rounded-xl bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-sm font-medium flex items-start gap-3 border border-red-200 dark:border-red-800/30">
              <AlertCircle size={20} className="shrink-0 mt-0.5" />
              <p>{error}</p>
            </div>
          )}

          <form id="create-ot-form" onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                Valor actual de {t.metric.toLowerCase()} <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  type="number"
                  value={metric}
                  onChange={(e) => setMetric(e.target.value === '' ? '' : Number(e.target.value))}
                  placeholder={`Mínimo sugerido: ${lastMetric}`}
                  className="block w-full pl-4 pr-12 py-3 border border-slate-300 dark:border-slate-600 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-primary-500 font-medium transition-colors"
                />
              </div>
              <p className="mt-1.5 text-xs text-slate-500 font-medium">Último registro conocido: {lastMetric.toLocaleString()}</p>
            </div>

            <hr className="border-slate-200 dark:border-slate-700" />

            <div>
              <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                Título del trabajo <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ej: Revisión general, Service, Mantenimiento..."
                className="block w-full px-4 py-3 border border-slate-300 dark:border-slate-600 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors"
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                Motivo de Ingreso (Opcional)
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
                placeholder="Comentarios adicionales del cliente sobre el problema..."
                className="block w-full px-4 py-3 border border-slate-300 dark:border-slate-600 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-primary-500 resize-none transition-colors"
              />
            </div>
          </form>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 flex justify-end gap-3">
          <button 
            type="button" 
            onClick={onClose}
            className="px-5 py-2.5 rounded-lg text-sm font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
          >
            Cancelar
          </button>
          <button 
            type="submit" 
            form="create-ot-form"
            className="flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-bold bg-primary-600 hover:bg-primary-700 text-white shadow-sm transition-colors"
          >
            <Save size={18} />
            Ingresar {t.asset.singular}
          </button>
        </div>

      </div>
    </div>
  );
}
