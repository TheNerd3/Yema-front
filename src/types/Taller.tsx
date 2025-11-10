// Types for Taller (workshop) based on backend Mongoose schema
// Matches fields: name, description, images, imageTaller, teacher, startTime, endTime, cupo, enrolledCount

export const HHMM = /^([01]\d|2[0-3]):[0-5]\d$/; // "HH:mm"

export interface Taller {
	_id?: string;
	name: string;
	description?: string | null;
	images?: string[]; // array of image URLs
	imageTaller?: string | null; // optional portada

	// Precio y duración
	price?: number; // importe en moneda local
	currency?: string; // e.g. 'ARS'
	duration?: string; // e.g. "10 sesiones", "3 meses"
	totalHours?: number; // horas totales del taller (opcional)
	modality?: "presencial" | "online" | "hybrid";

	// Reference id to Teacher (ObjectId as string)
	teacher: string;

	// Días de la semana en los que se dicta el taller
	days?: Array<
		"lunes" | "martes" | "miercoles" | "jueves" | "viernes" | "sabado" | "domingo"
	>;

	// Time strings in "HH:mm" format
	startTime: string;
	endTime: string;

	cupo: number;

	// Denormalized count (maintained by backend). Defaults to 0.
	enrolledCount?: number;

	// Virtual computed by Mongoose: cupo - enrolledCount (>= 0)
	// On the client this may come from the backend or be computed locally.
	availableSlots?: number;

	// Timestamps
	createdAt?: string | Date;
	updatedAt?: string | Date;
}

// Payload for creating a new Taller - backend will set timestamps and enrolledCount
export type CreateTallerPayload = Omit<
	Taller,
	'_id' | 'createdAt' | 'updatedAt' | 'enrolledCount' | 'availableSlots'
> & {
	images?: string[];
	imageTaller?: string | null;
};

// Partial for updates
export type UpdateTallerPayload = Partial<CreateTallerPayload>;

// Small helper to compute available slots the same way Mongoose virtual does
export function computeAvailableSlots(t: { cupo: number; enrolledCount?: number | null }): number {
	const enrolled = t.enrolledCount || 0;
	return Math.max(0, (t.cupo || 0) - enrolled);
}

