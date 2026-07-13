import { z } from 'zod';

// Roles del sistema
export const RoleEnum = z.enum(['ADMIN', 'RECEPCION', 'OPERARIO']);
export type Role = z.infer<typeof RoleEnum>;

// Perfil de Usuario con Custom Claims esperados
export const UserProfileSchema = z.object({
  uid: z.string(),
  email: z.string().email(),
  tenant_id: z.string(),
  roles: z.array(RoleEnum),
  displayName: z.string().optional(),
});
export type UserProfile = z.infer<typeof UserProfileSchema>;

// Tenant base
export const TenantSchema = z.object({
  id: z.string(),
  name: z.string(),
  isActive: z.boolean().default(true),
  createdAt: z.string().datetime().optional(),
});
export type Tenant = z.infer<typeof TenantSchema>;
