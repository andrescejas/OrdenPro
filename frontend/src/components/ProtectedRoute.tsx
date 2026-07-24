import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Role } from '@tallerflow/shared';

export function ProtectedRoute({ children, allowedRoles }: { children: React.ReactNode, allowedRoles?: Role[] }) {
  const { currentUser, roles } = useAuth();
  const location = useLocation();

  if (!currentUser) {
    // Redirigir al login pero guardando la ubicación a la que intentaban ir
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Verificar roles si se especificaron
  if (allowedRoles && allowedRoles.length > 0) {
    const hasRole = allowedRoles.some(role => roles.includes(role));
    if (!hasRole) {
      // Si es operario, llevarlo a workspace
      if (roles.includes('OPERARIO')) {
        return <Navigate to="/workspace" replace />;
      }
      // Si es de oficina, llevarlo al dashboard principal
      if (roles.includes('ADMIN') || roles.includes('RECEPCION')) {
        return <Navigate to="/" replace />;
      }
      // Si no tiene ningún rol válido o es un usuario nuevo en el emulador, mandarlo a una ruta segura o mostrar un mensaje
      return (
        <div className="flex h-screen items-center justify-center bg-slate-50 text-slate-900 p-6 flex-col text-center">
          <h1 className="text-2xl font-bold mb-2">Acceso Denegado</h1>
          <p className="mb-4">Tu usuario no tiene ningún rol asignado en el sistema.</p>
          <p className="text-sm text-slate-500 mb-6">Si estás en el emulador, asignale un rol en AuthContext o creá un usuario admin.</p>
        </div>
      );
    }
  }

  return <>{children}</>;
}
