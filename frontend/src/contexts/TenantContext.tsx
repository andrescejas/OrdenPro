import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { useAuth } from './AuthContext';
import { TenantIndustry, Tenant, TenantDictionary, Dictionaries } from '@tallerflow/shared';

interface TenantContextType {
  tenant: Tenant | null;
  industry: TenantIndustry;
  t: TenantDictionary;
  loading: boolean;
}

const TenantContext = createContext<TenantContextType | undefined>(undefined);

export function useTenant() {
  const context = useContext(TenantContext);
  if (context === undefined) {
    throw new Error('useTenant debe ser usado dentro de un TenantProvider');
  }
  return context;
}

export function TenantProvider({ children }: { children: ReactNode }) {
  const { tenantId, currentUser } = useAuth();
  const [tenant, setTenant] = useState<Tenant | null>(null);
  const [industry, setIndustry] = useState<TenantIndustry>('AUTOMOTOR'); // Default
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Si no hay usuario ni tenant, reiniciamos estado pero no cargamos nada
    if (!currentUser || !tenantId) {
      setTenant(null);
      setIndustry('AUTOMOTOR');
      setLoading(false); // No bloqueamos si no hay sesión, ProtectedRoute lo hará
      return;
    }

    setLoading(true);
    const tenantRef = doc(db, 'tenants', tenantId);
    const unsubscribe = onSnapshot(tenantRef, (docSnap) => {
      if (docSnap.exists()) {
        const data = { id: docSnap.id, ...docSnap.data() } as Tenant;
        setTenant(data);
        if (data.industry) {
          setIndustry(data.industry);
        }
      } else {
        console.warn(`No se encontró el documento para el tenant ${tenantId}`);
      }
      setLoading(false);
    }, (error) => {
      console.error("Error suscribiéndose al tenant:", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [tenantId, currentUser]);

  const value = {
    tenant,
    industry,
    t: Dictionaries[industry],
    loading
  };

  return (
    <TenantContext.Provider value={value}>
      {children}
    </TenantContext.Provider>
  );
}
