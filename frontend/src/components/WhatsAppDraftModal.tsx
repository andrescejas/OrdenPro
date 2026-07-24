import { useState } from 'react';
import { X, Send } from 'lucide-react';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '../../lib/firebase';

interface WhatsAppDraftModalProps {
  assetId: string;
  phoneNumber?: string;
  initialMessage: string;
  onClose: () => void;
}

export function WhatsAppDraftModal({ assetId, phoneNumber = '', initialMessage, onClose }: WhatsAppDraftModalProps) {
  const [message, setMessage] = useState(initialMessage);
  const [phone, setPhone] = useState(phoneNumber);
  const [isUpdating, setIsUpdating] = useState(false);

  const handleSend = async () => {
    setIsUpdating(true);
    try {
      // Marcar alerta como ENVIADO_MANUAL
      const assetRef = doc(db, 'assets', assetId);
      await updateDoc(assetRef, { nextServiceReminderStatus: 'ENVIADO_MANUAL' });
      
      // Abrir WhatsApp
      const encodedMsg = encodeURIComponent(message);
      // Remover caracteres no numéricos excepto el + para el link
      const cleanPhone = phone.replace(/[^\d+]/g, '');
      const url = `https://wa.me/${cleanPhone}?text=${encodedMsg}`;
      window.open(url, '_blank');
      onClose();
    } catch (error) {
      console.error("Error updating reminder status:", error);
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl w-full max-w-md overflow-hidden flex flex-col">
        <div className="flex justify-between items-center p-4 border-b border-slate-200 dark:border-slate-700">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">Recordatorio de Servicio</h2>
          <button onClick={onClose} className="p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-full transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <div className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
              Teléfono (WhatsApp)
            </label>
            <input 
              type="text" 
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Ej: 549112345678"
              className="w-full px-4 py-2 border-2 border-slate-200 dark:border-slate-600 rounded-lg bg-slate-50 dark:bg-slate-900 focus:border-primary-500 text-slate-900 dark:text-white"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
              Mensaje sugerido por IA
            </label>
            <textarea 
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={6}
              className="w-full px-4 py-2 border-2 border-slate-200 dark:border-slate-600 rounded-lg bg-slate-50 dark:bg-slate-900 focus:border-primary-500 text-slate-900 dark:text-white"
            />
          </div>
        </div>

        <div className="p-4 border-t border-slate-200 dark:border-slate-700 flex justify-end gap-3 bg-slate-50 dark:bg-slate-900/50">
          <button onClick={onClose} className="px-5 py-2 font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors">
            Cancelar
          </button>
          <button 
            onClick={handleSend} 
            disabled={isUpdating || !phone || !message}
            className="flex items-center gap-2 px-5 py-2 font-bold text-white bg-green-600 hover:bg-green-700 rounded-lg transition-colors disabled:opacity-50"
          >
            <Send className="w-4 h-4" />
            Enviar WhatsApp
          </button>
        </div>
      </div>
    </div>
  );
}
