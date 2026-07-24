import React, { useState, useEffect } from 'react';
import { Moon, Sun, Menu, Home, Users, Settings, Briefcase, LogOut } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [darkMode, setDarkMode] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const { logout, currentUser } = useAuth();

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  return (
    <div className="flex h-screen w-full bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-50 overflow-hidden font-sans">
      
      {/* Sidebar */}
      <div className={`transition-all duration-300 ease-in-out ${sidebarOpen ? 'w-64' : 'w-20'} bg-white dark:bg-slate-800 border-r border-slate-200 dark:border-slate-700 flex flex-col`}>
        <div className="flex items-center justify-between p-4 border-b border-slate-200 dark:border-slate-700 h-16">
          {sidebarOpen && <span className="font-bold text-xl text-primary-600 dark:text-primary-500 whitespace-nowrap overflow-hidden">SaaS Operaciones</span>}
          <button onClick={() => setSidebarOpen(!sidebarOpen)} className="p-2 rounded-md hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors cursor-pointer">
            <Menu size={20} />
          </button>
        </div>
        
        <nav className="flex-1 py-4 space-y-2 px-2 overflow-y-auto">
          <NavItem to="/" icon={<Home size={20} />} label="Dashboard" isOpen={sidebarOpen} />
          <NavItem to="/orders" icon={<Briefcase size={20} />} label="Órdenes (OT)" isOpen={sidebarOpen} />
          <NavItem to="/clients" icon={<Users size={20} />} label="Clientes y Activos" isOpen={sidebarOpen} />
          <NavItem to="/catalog" icon={<Briefcase size={20} />} label="Catálogo" isOpen={sidebarOpen} />
          <NavItem to="/settings" icon={<Settings size={20} />} label="Configuración" isOpen={sidebarOpen} />
        </nav>

        <div className="p-4 border-t border-slate-200 dark:border-slate-700 space-y-2">
          <button 
            onClick={() => setDarkMode(!darkMode)} 
            className="flex items-center justify-center w-full p-2 rounded-md bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors cursor-pointer"
          >
            {darkMode ? <Sun size={20} className="text-yellow-400" /> : <Moon size={20} className="text-slate-600" />}
            {sidebarOpen && <span className="ml-2 font-medium">{darkMode ? 'Modo Claro' : 'Modo Oscuro'}</span>}
          </button>
          
          <button 
            onClick={logout} 
            className="flex items-center justify-center w-full p-2 rounded-md bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/40 transition-colors cursor-pointer"
          >
            <LogOut size={20} />
            {sidebarOpen && <span className="ml-2 font-medium">Cerrar Sesión</span>}
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col h-full overflow-hidden">
        <header className="h-16 flex items-center justify-between px-6 bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 shadow-sm z-10">
          <h1 className="text-xl font-semibold">Dashboard Principal</h1>
          <div className="flex items-center space-x-4">
             <div className="w-8 h-8 rounded-full bg-primary-500 flex items-center justify-center text-white font-bold" title={currentUser?.email || ''}>
               {currentUser?.email?.charAt(0).toUpperCase() || 'U'}
             </div>
          </div>
        </header>

        <main className="flex-1 p-6 overflow-y-auto bg-slate-50 dark:bg-slate-900">
          {children}
        </main>
      </div>

    </div>
  );
}

function NavItem({ to, icon, label, isOpen }: { to: string, icon: React.ReactNode, label: string, isOpen: boolean }) {
  const location = useLocation();
  const active = location.pathname === to;
  return (
    <Link to={to} className={`flex items-center px-3 py-2.5 rounded-lg transition-colors ${active ? 'bg-primary-50 dark:bg-primary-500/10 text-primary-600 dark:text-primary-400' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100'}`}>
      <div className="flex-shrink-0">{icon}</div>
      {isOpen && <span className="ml-3 font-medium truncate">{label}</span>}
    </Link>
  )
}
