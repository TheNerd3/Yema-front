// src/services/eventService.ts
import { Evento, CreateEventoPayload, UpdateEventoPayload } from "../types/Eventos";

const BASE = (process.env.NEXT_PUBLIC_API_BASE || "").replace(/\/$/, "");

// Manejo local de respuestas/errores
async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    let msg = `${res.status} ${res.statusText}`;
    try {
      const data = await res.json();
      msg = data?.error || data?.message || msg;
    } catch {
      /* respuesta no JSON */
    }
    throw new Error(msg);
  }
  if (res.status === 204) return {} as T;
  try {
    return (await res.json()) as T;
  } catch {
    throw new Error("Error al parsear la respuesta del servidor.");
  }
}

// =====================================================
// 🎉 ENDPOINTS DE EVENTOS
// =====================================================

// Listar eventos (opcional: filtros ?from, ?to, ?q, ?page, ?limit)
export const getEvents = (params?: {
  from?: string; to?: string; q?: string; page?: number; limit?: number;
}): Promise<Evento[]> => {
  const qs = params
    ? "?" +
      Object.entries(params)
        .filter(([, v]) => v !== undefined && v !== null && v !== "")
        .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`)
        .join("&")
    : "";

  const url = `${BASE}/api/events${qs}`;
  return fetch(url)
    .then(handleResponse<Evento[]>)
    .catch((err) => {
      console.error("getEvents error:", err);
      throw new Error(err?.message || "Error al conectar con el servidor.");
    });
};

// Obtener evento por ID
export const getEventById = (id: string): Promise<Evento> => {
  const url = `${BASE}/api/events/${id}`;
  return fetch(url)
    .then(handleResponse<Evento>)
    .catch((err) => {
      console.error("getEventById error:", err);
      throw new Error(err?.message || "Error al conectar con el servidor.");
    });
};

// Crear evento
export const createEvent = (data: CreateEventoPayload): Promise<Evento> => {
  const url = `${BASE}/api/events`;
  return fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  })
    .then(handleResponse<Evento>)
    .catch((err) => {
      console.error("createEvent error:", err);
      throw new Error(err?.message || "Error al conectar con el servidor.");
    });
};

// Actualizar evento
export const updateEvent = (id: string, data: UpdateEventoPayload): Promise<Evento> => {
  const url = `${BASE}/api/events/${id}`;
  return fetch(url, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  })
    .then(handleResponse<Evento>)
    .catch((err) => {
      console.error("updateEvent error:", err);
      throw new Error(err?.message || "Error al conectar con el servidor.");
    });
};

// Eliminar evento
export const deleteEvent = (id: string): Promise<void> => {
  const url = `${BASE}/api/events/${id}`;
  return fetch(url, { method: "DELETE" })
    .then(handleResponse<void>)
    .catch((err) => {
      console.error("deleteEvent error:", err);
      throw new Error(err?.message || "Error al conectar con el servidor.");
    });
};

// Generar eventos de cumpleaños (alumnos + teachers) para la próxima ocurrencia
// Opcional: baseDate (ISO) para calcular desde otra fecha
export const generateBirthdayEvents = (baseDate?: string): Promise<Evento[]> => {
  const qs = baseDate ? `?baseDate=${encodeURIComponent(baseDate)}` : "";
  const url = `${BASE}/api/events/generate/birthdays${qs}`;
  return fetch(url, { method: "POST" })
    .then(handleResponse<Evento[]>)
    .catch((err) => {
      console.error("generateBirthdayEvents error:", err);
      throw new Error(err?.message || "Error al conectar con el servidor.");
    });
};
