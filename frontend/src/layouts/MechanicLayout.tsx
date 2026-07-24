import React from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut, Wrench } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useTenant } from '../contexts/TenantContext';

export function MechanicLayout({ children }: { children: React.ReactNode }) {
  const { logout } = useAuth();
  const { tenant } = useTenant();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (error) {
      console.error("Error al cerrar sesión", error);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-900 flex flex-col font-sans">
      {/* Top Navigation */}
      <header className="bg-white dark:bg-slate-800 shadow-sm border-b border-slate-200 dark:border-slate-700 h-16 shrink-0 flex items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-2 text-primary-600 dark:text-primary-400 cursor-pointer" onClick={() => navigate('/workspace')}>
          <div className="bg-primary-100 dark:bg-primary-900/30 p-2 rounded-lg">
            <Wrench size={24} />
          </div>
          <span className="text-xl font-black tracking-tight">{tenant?.name || 'SaaS Operaciones'}</span>
        </div>

        <button 
          onClick={handleLogout}
          className="p-2 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition-colors"
          title="Cerrar sesión"
        >
          <LogOut size={20} />
        </button>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-4 sm:p-6 pb-24">
        {children}
      </main>
      
      {/* Bottom bar space just in case for mobile */}
    </div>
  );
}
