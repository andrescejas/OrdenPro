import { TenantIndustry } from './schemas';

export interface TenantDictionary {
  asset: {
    singular: string;
    plural: string;
  };
  identifier: string;
  metric: string;
  exampleIdentifier: string;
}

export const Dictionaries: Record<TenantIndustry, TenantDictionary> = {
  AUTOMOTOR: {
    asset: {
      singular: 'Vehículo',
      plural: 'Vehículos'
    },
    identifier: 'Patente',
    metric: 'Kilometraje',
    exampleIdentifier: 'AB123CD'
  },
  EDILICIO: {
    asset: {
      singular: 'Equipo',
      plural: 'Equipos'
    },
    identifier: 'Ubicación',
    metric: 'Meses',
    exampleIdentifier: 'Piso 1 - Of A'
  },
  INDUSTRIAL: {
    asset: {
      singular: 'Máquina',
      plural: 'Máquinas'
    },
    identifier: 'Nº de Serie',
    metric: 'Horas de uso',
    exampleIdentifier: 'SN-987654'
  }
};
