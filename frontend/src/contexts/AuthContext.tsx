import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { User, onAuthStateChanged, signOut as firebaseSignOut } from 'firebase/auth';
import { auth } from '../../lib/firebase';
import { Role } from '@tallerflow/shared';

interface AuthContextType {
  currentUser: User | null;
  tenantId: string | null;
  roles: Role[];
  loading: boolean;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth debe ser usado dentro de un AuthProvider');
  }
  return context;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [tenantId, setTenantId] = useState<string | null>(null);
  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      if (user) {
        try {
          const token = await user.getIdTokenResult();
          let tid = (token.claims.tenant_id as string) || null;
          
          // Hack para desarrollo local (emuladores): si no hay tenant, asignamos uno por defecto
          if (!tid && import.meta.env.DEV) {
            tid = "demo-tenant-local";
          }
          
          setTenantId(tid);
          
          let userRoles = (token.claims.roles as Role[]) || [];
          // Hack para desarrollo local: asignamos roles según el email para facilitar pruebas
          if (userRoles.length === 0 && import.meta.env.DEV && user.email) {
            const email = user.email.toLowerCase();
            if (email.includes('recepcion')) {
              userRoles = ['RECEPCION'];
            } else if (email.includes('operario') || email.includes('mecanico')) {
              userRoles = ['OPERARIO'];
            } else {
              userRoles = ['ADMIN']; // Por defecto o si incluye 'admin'
            }
          }
          setRoles(userRoles);
        } catch (e) {
          console.error("Error fetching claims", e);
        }
      } else {
        setTenantId(null);
        setRoles([]);
      }
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const logout = async () => {
    try {
      await firebaseSignOut(auth);
    } catch (error) {
      console.error("Error al cerrar sesión", error);
    }
  };

  const value = {
    currentUser,
    tenantId,
    roles,
    loading,
    logout
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
}
