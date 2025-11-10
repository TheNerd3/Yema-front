// Types for Cuota (payment/installment) based on backend Mongoose schema

export const CUOTA_STATUS = ["pagada", "pendiente"] as const;
export type CuotaStatus = (typeof CUOTA_STATUS)[number];

export interface Cuota {
  _id?: string;

  alumno: string; // ObjectId as string
  inscripcion: string; // ObjectId as string

  periodYear: number; // 2025
  periodMonth: number; // 1..12

  amount: number;
  dueDate?: string | Date;
  status?: CuotaStatus;

  paidAt?: string | Date;
  paymentMethod?: string | null;
  receiptUrl?: string | null;

  // Timestamps
  createdAt?: string | Date;
  updatedAt?: string | Date;
}

export type CreateCuotaPayload = Omit<Cuota, '_id' | 'createdAt' | 'updatedAt'>;
export type UpdateCuotaPayload = Partial<CreateCuotaPayload>;

export function parseCuotaDates(c: Cuota): Cuota {
  return {
    ...c,
    dueDate: c.dueDate ? (c.dueDate instanceof Date ? c.dueDate : new Date(c.dueDate)) : undefined,
    paidAt: c.paidAt ? (c.paidAt instanceof Date ? c.paidAt : new Date(c.paidAt)) : undefined,
    createdAt: c.createdAt ? (c.createdAt instanceof Date ? c.createdAt : new Date(c.createdAt)) : undefined,
    updatedAt: c.updatedAt ? (c.updatedAt instanceof Date ? c.updatedAt : new Date(c.updatedAt)) : undefined,
  };
}
