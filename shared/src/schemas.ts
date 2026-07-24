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

export const TenantIndustryEnum = z.enum(['AUTOMOTOR', 'EDILICIO', 'INDUSTRIAL']);
export type TenantIndustry = z.infer<typeof TenantIndustryEnum>;

// Tenant base
export const TenantSchema = z.object({
  id: z.string(),
  name: z.string(),
  isActive: z.boolean().default(true),
  industry: TenantIndustryEnum.default('AUTOMOTOR'),
  createdAt: z.string().datetime().optional(),
});
export type Tenant = z.infer<typeof TenantSchema>;

// Cliente
export const ClientSchema = z.object({
  id: z.string().optional(),
  tenant_id: z.string(),
  fullName: z.string().min(2, "El nombre debe tener al menos 2 caracteres"),
  email: z.string().email().optional().or(z.literal('')),
  phone: z.string().optional(),
  documentId: z.string().optional(), // DNI, RUT, etc.
  createdAt: z.string().datetime().optional(),
});
export type Client = z.infer<typeof ClientSchema>;

// Activo (Vehículo/Equipo)
export const AssetSchema = z.object({
  id: z.string().optional(),
  tenant_id: z.string(),
  client_id: z.string(), // Foreign key to Client
  identifier: z.string().min(2, "El identificador (ej. patente) es obligatorio").toUpperCase(),
  brand: z.string().optional(),
  model: z.string().optional(),
  year: z.number().int().optional(),
  lastMetric: z.number().int().optional(), // Kilometraje u horas de uso
  nextServiceDate: z.string().datetime().optional(), // Fecha predictiva calculada por el backend
  createdAt: z.string().datetime().optional(),
});
export type Asset = z.infer<typeof AssetSchema>;

// Ítem de Catálogo (Servicios o Materiales)
export const CatalogItemTypeEnum = z.enum(['SERVICE', 'MATERIAL']);
export const CatalogItemSchema = z.object({
  id: z.string().optional(),
  tenant_id: z.string(),
  name: z.string().min(2, "El nombre es obligatorio"),
  price: z.number().min(0, "El precio no puede ser negativo"),
  type: CatalogItemTypeEnum.default('SERVICE'),
  isActive: z.boolean().default(true),
});
export type CatalogItem = z.infer<typeof CatalogItemSchema>;

// Estados de la Orden de Trabajo (Actualizados a los oficiales)
export const WorkOrderStatusEnum = z.enum([
  'RECIBIDO',
  'DIAGNOSTICADO',
  'PRESUPUESTADO',
  'APROBADO',
  'EN_REPARACION',
  'LISTO_PARA_ENTREGAR',
  'ENTREGADO',
  'CANCELADO'
]);
export type WorkOrderStatus = z.infer<typeof WorkOrderStatusEnum>;

// Dummy schemas for AI requests (placeholder para Epic 4)
export const GenerateReminderRequest = z.object({
  assetIdentifier: z.string(),
  clientName: z.string(),
  tenantIndustry: TenantIndustryEnum.default('AUTOMOTOR')
});
export type GenerateReminderRequest = z.infer<typeof GenerateReminderRequest>;
export const TranslateDiagnosisRequest = z.object({
  workOrderId: z.string(),
  rawDiagnosis: z.string(),
  tenantIndustry: TenantIndustryEnum.default('AUTOMOTOR')
});
export type TranslateDiagnosisRequest = z.infer<typeof TranslateDiagnosisRequest>;

// Ítem de Presupuesto
export const BudgetItemSchema = z.object({
  id: z.string(),
  name: z.string().min(1, "El nombre es obligatorio"),
  quantity: z.number().min(1, "La cantidad debe ser mayor a 0"),
  unitPrice: z.number().min(0, "El precio no puede ser negativo"),
  type: CatalogItemTypeEnum.default('SERVICE')
});
export type BudgetItem = z.infer<typeof BudgetItemSchema>;

// Esquema de Orden de Trabajo
export const WorkOrderSchema = z.object({
  id: z.string().optional(), // Opcional al crear
  tenant_id: z.string(),
  asset_id: z.string(), // Referencia al Activo
  client_id: z.string().optional(), // Denormalizado para búsqueda rápida (opcional)
  title: z.string().min(3, "El título debe tener al menos 3 caracteres"),
  description: z.string().optional(),
  status: WorkOrderStatusEnum.default('RECIBIDO'),
  assigned_to: z.string().optional(), // ID del operario
  mechanic_name: z.string().optional(), // Nombre/Email denormalizado del operario
  is_paused: z.boolean().default(false), // Flag visual de pausa
  metric_at_entry: z.number().int().optional(), // Kilometraje al ingresar
  items: z.array(BudgetItemSchema).optional(), // Ítems del presupuesto
  created_at: z.string().datetime().optional(),
  updated_at: z.string().datetime().optional(),
});
export type WorkOrder = z.infer<typeof WorkOrderSchema>;
