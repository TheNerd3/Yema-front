// Types for Teacher (Maestro) based on backend Mongoose schema

export interface Maestro {
  _id?: string;
  firstName: string;
  lastName: string;
  description?: string | null;
  email?: string | null;
  phone?: string | null;
  birthDate?: string | Date;

  // Timestamps
  createdAt?: string | Date;
  updatedAt?: string | Date;
}

export type CreateMaestroPayload = Omit<Maestro, '_id' | 'createdAt' | 'updatedAt'>;
export type UpdateMaestroPayload = Partial<CreateMaestroPayload>;

export function parseMaestroDates(m: Maestro): Maestro {
  return {
    ...m,
    birthDate: m.birthDate instanceof Date ? m.birthDate : m.birthDate ? new Date(m.birthDate) : undefined,
    createdAt: m.createdAt ? (m.createdAt instanceof Date ? m.createdAt : new Date(m.createdAt)) : undefined,
    updatedAt: m.updatedAt ? (m.updatedAt instanceof Date ? m.updatedAt : new Date(m.updatedAt)) : undefined,
  };
}
