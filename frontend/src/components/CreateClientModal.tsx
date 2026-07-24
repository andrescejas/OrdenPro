import { useState } from 'react';
import { X, Save, AlertCircle } from 'lucide-react';
import { useTenant } from '../contexts/TenantContext';

interface CreateClientModalProps {
  onClose: () => void;
  onSave: (clientData: any, assetData?: any) => Promise<void>;
  initialIdentifier?: string; // Si viene desde el buscador
}

export function CreateClientModal({ onClose, onSave, initialIdentifier = '' }: CreateClientModalProps) {
  const { t } = useTenant();
  
  // Client state
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [documentId, setDocumentId] = useState('');

  // Asset state
  const [addAsset, setAddAsset] = useState(!!initialIdentifier);
  const [identifier, setIdentifier] = useState(initialIdentifier);
  const [brand, setBrand] = useState('');
  const [model, setModel] = useState('');
  const [year, setYear] = useState<number | ''>('');

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!fullName.trim()) {
      setError('El nombre completo del cliente es obligatorio.');
      return;
    }

    if (addAsset && !identifier.trim()) {
      setError(`El/la ${t.identifier.toLowerCase()} del ${t.asset.singular.toLowerCase()} es obligatorio/a.`);
      return;
    }

    setLoading(true);
    try {
      const clientData = {
        fullName: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        documentId: documentId.trim(),
      };

      let assetData = undefined;
      if (addAsset) {
        assetData = {
          identifier: identifier.trim().toUpperCase(),
          brand: brand.trim(),
          model: model.trim(),
          year: year === '' ? null : year,
        };
      }

      await onSave(clientData, assetData);
    } catch (err: any) {
      setError(err.message || 'Error al guardar.');
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh] font-sans border border-slate-200 dark:border-slate-700 animate-in fade-in zoom-in-95 duration-200">
        
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 shrink-0">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">Registrar Nuevo Cliente</h2>
          <button 
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        <div className="p-6 overflow-y-auto">
          {error && (
            <div className="mb-6 p-4 rounded-xl bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-sm font-medium flex items-start gap-3 border border-red-200 dark:border-red-800/30">
              <AlertCircle size={20} className="shrink-0 mt-0.5" />
              <p>{error}</p>
            </div>
          )}

          <form id="create-client-form" onSubmit={handleSubmit} className="space-y-8">
            
            {/* Sección Cliente */}
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Datos del Cliente</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1.5">Nombre Completo <span className="text-red-500">*</span></label>
                  <input type="text" value={fullName} onChange={e => setFullName(e.target.value)} className="block w-full px-4 py-2.5 border border-slate-300 dark:border-slate-600 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-primary-500" placeholder="Ej: Juan Pérez" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1.5">Teléfono</label>
                  <input type="text" value={phone} onChange={e => setPhone(e.target.value)} className="block w-full px-4 py-2.5 border border-slate-300 dark:border-slate-600 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-primary-500" placeholder="+54 11 1234-5678" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1.5">Email</label>
                  <input type="email" value={email} onChange={e => setEmail(e.target.value)} className="block w-full px-4 py-2.5 border border-slate-300 dark:border-slate-600 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-primary-500" placeholder="correo@ejemplo.com" />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1.5">DNI / RUT / CUIT</label>
                  <input type="text" value={documentId} onChange={e => setDocumentId(e.target.value)} className="block w-full px-4 py-2.5 border border-slate-300 dark:border-slate-600 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-primary-500" />
                </div>
              </div>
            </div>

            <hr className="border-slate-200 dark:border-slate-700" />

            {/* Sección Activo */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Asociar {t.asset.singular}</h3>
                <label className="flex items-center cursor-pointer">
                  <div className="relative">
                    <input type="checkbox" className="sr-only" checked={addAsset} onChange={e => setAddAsset(e.target.checked)} />
                    <div className={`block w-10 h-6 rounded-full transition-colors ${addAsset ? 'bg-primary-500' : 'bg-slate-300 dark:bg-slate-600'}`}></div>
                    <div className={`absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition-transform ${addAsset ? 'transform translate-x-4' : ''}`}></div>
                  </div>
                </label>
              </div>

              {addAsset && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-50 dark:bg-slate-900/50 p-4 rounded-xl border border-slate-200 dark:border-slate-700">
                  <div>
                    <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1.5">{t.identifier} <span className="text-red-500">*</span></label>
                    <input type="text" value={identifier} onChange={e => setIdentifier(e.target.value.toUpperCase())} className="block w-full px-4 py-2.5 border border-slate-300 dark:border-slate-600 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-primary-500 uppercase font-bold" placeholder="AB123CD" />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1.5">Marca</label>
                    <input type="text" value={brand} onChange={e => setBrand(e.target.value)} className="block w-full px-4 py-2.5 border border-slate-300 dark:border-slate-600 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-primary-500" placeholder="Ej: Toyota" />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1.5">Modelo</label>
                    <input type="text" value={model} onChange={e => setModel(e.target.value)} className="block w-full px-4 py-2.5 border border-slate-300 dark:border-slate-600 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-primary-500" placeholder="Ej: Hilux" />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1.5">Año</label>
                    <input type="number" value={year} onChange={e => setYear(e.target.value === '' ? '' : Number(e.target.value))} className="block w-full px-4 py-2.5 border border-slate-300 dark:border-slate-600 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-primary-500" placeholder="Ej: 2021" />
                  </div>
                </div>
              )}
            </div>

          </form>
        </div>

        <div className="px-6 py-4 border-t border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 flex justify-end gap-3 shrink-0">
          <button 
            type="button" 
            onClick={onClose}
            disabled={loading}
            className="px-5 py-2.5 rounded-lg text-sm font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors disabled:opacity-50"
          >
            Cancelar
          </button>
          <button 
            type="submit" 
            form="create-client-form"
            disabled={loading}
            className="flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-bold bg-primary-600 hover:bg-primary-700 text-white shadow-sm transition-colors disabled:opacity-50"
          >
            <Save size={18} />
            {loading ? 'Guardando...' : 'Registrar'}
          </button>
        </div>

      </div>
    </div>
  );
}
