// Types for Alumno based on backend Mongoose schema

export interface Alumno {
  _id?: string;
  firstName: string;
  lastName: string;
  birthDate: string | Date; // ISO date string or Date
  dni: string;
  motherPhone?: string | null;
  fatherPhone?: string | null;
  imageAlumno?: string | null; // URL

  // Timestamps
  createdAt?: string | Date;
  updatedAt?: string | Date;
}

export type CreateAlumnoPayload = Omit<Alumno, '_id' | 'createdAt' | 'updatedAt'>;
export type UpdateAlumnoPayload = Partial<CreateAlumnoPayload>;

export function parseAlumnoDates(a: Alumno): Alumno {
  return {
    ...a,
    birthDate: a.birthDate instanceof Date ? a.birthDate : new Date(a.birthDate),
    createdAt: a.createdAt ? (a.createdAt instanceof Date ? a.createdAt : new Date(a.createdAt)) : undefined,
    updatedAt: a.updatedAt ? (a.updatedAt instanceof Date ? a.updatedAt : new Date(a.updatedAt)) : undefined,
  };
}
