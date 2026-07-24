import { useState } from 'react';
import { AlertTriangle, X } from 'lucide-react';

interface DoubleConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title?: string;
  message?: string;
  confirmWord?: string;
}

export function DoubleConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  title = 'Acción Irreversible',
  message = '¿Estás seguro de que deseas realizar esta acción? Esta operación no se puede deshacer y sellará el documento.',
  confirmWord = 'ENTREGAR'
}: DoubleConfirmModalProps) {
  const [inputWord, setInputWord] = useState('');

  if (!isOpen) return null;

  const isConfirmed = inputWord === confirmWord;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/75 backdrop-blur-sm">
      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl w-full max-w-md overflow-hidden border border-red-200 dark:border-red-900/50">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-700 flex justify-between items-center bg-red-50 dark:bg-red-900/20">
          <div className="flex items-center gap-2 text-red-600 dark:text-red-400">
            <AlertTriangle size={20} />
            <h3 className="font-bold text-lg">{title}</h3>
          </div>
          <button 
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4">
          <p className="text-slate-600 dark:text-slate-300 font-medium">
            {message}
          </p>
          
          <div className="bg-slate-50 dark:bg-slate-900/50 p-4 rounded-xl border border-slate-200 dark:border-slate-700">
            <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">
              Para confirmar, escribe la palabra <span className="text-red-600 dark:text-red-400 select-all font-mono">{confirmWord}</span>
            </label>
            <input
              type="text"
              value={inputWord}
              onChange={(e) => setInputWord(e.target.value)}
              placeholder={confirmWord}
              className="block w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-colors font-mono uppercase"
              autoFocus
            />
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors"
          >
            Cancelar
          </button>
          <button
            onClick={() => {
              if (isConfirmed) {
                onConfirm();
              }
            }}
            disabled={!isConfirmed}
            className={`px-4 py-2 text-sm font-bold rounded-lg transition-colors flex items-center gap-2 ${
              isConfirmed 
                ? 'bg-red-600 hover:bg-red-700 text-white shadow-sm' 
                : 'bg-slate-200 dark:bg-slate-700 text-slate-400 cursor-not-allowed'
            }`}
          >
            Confirmar Acción
          </button>
        </div>
      </div>
    </div>
  );
}
