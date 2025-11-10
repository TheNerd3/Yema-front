// Types for Inscripcion (Enrollment) based on backend Mongoose schema

export interface Inscripcion {
  _id?: string;

  // References
  alumno: string; // ObjectId as string
  taller: string; // ObjectId as string

  startDate: string | Date;
  endDate?: string | Date;
  isActive?: boolean;

  // Snapshot of taller image at time of enrollment
  imageTallerSnapshot?: string | null;

  // Timestamps
  createdAt?: string | Date;
  updatedAt?: string | Date;
}

export type CreateInscripcionPayload = Omit<Inscripcion, '_id' | 'createdAt' | 'updatedAt'>;
export type UpdateInscripcionPayload = Partial<CreateInscripcionPayload>;

export function parseInscripcionDates(i: Inscripcion): Inscripcion {
  return {
    ...i,
    startDate: i.startDate instanceof Date ? i.startDate : new Date(i.startDate),
    endDate: i.endDate ? (i.endDate instanceof Date ? i.endDate : new Date(i.endDate)) : undefined,
    createdAt: i.createdAt ? (i.createdAt instanceof Date ? i.createdAt : new Date(i.createdAt)) : undefined,
    updatedAt: i.updatedAt ? (i.updatedAt instanceof Date ? i.updatedAt : new Date(i.updatedAt)) : undefined,
  };
}
