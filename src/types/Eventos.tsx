// Types for Eventos (general events) based on backend Mongoose schema

export const EVENT_SOURCE_TYPES = ["manual", "alumno_birthday", "teacher_birthday"] as const;
export type EventSourceType = (typeof EVENT_SOURCE_TYPES)[number];

export const EVENT_SOURCE_MODELS = ["alumno", "teacher"] as const;
export type EventSourceModel = (typeof EVENT_SOURCE_MODELS)[number];

export interface Evento {
  _id?: string;

  name: string;
  description?: string | null;
  date: string | Date; // event date

  allDay?: boolean;

  sourceType?: EventSourceType;
  sourceId?: string | null; // ObjectId as string
  sourceModel?: EventSourceModel | null;

  // Timestamps
  createdAt?: string | Date;
  updatedAt?: string | Date;
}

export type CreateEventoPayload = Omit<Evento, '_id' | 'createdAt' | 'updatedAt'>;
export type UpdateEventoPayload = Partial<CreateEventoPayload>;

export function parseEventoDates(e: Evento): Evento {
  return {
    ...e,
    date: e.date instanceof Date ? e.date : new Date(e.date),
    createdAt: e.createdAt ? (e.createdAt instanceof Date ? e.createdAt : new Date(e.createdAt)) : undefined,
    updatedAt: e.updatedAt ? (e.updatedAt instanceof Date ? e.updatedAt : new Date(e.updatedAt)) : undefined,
  };
}
