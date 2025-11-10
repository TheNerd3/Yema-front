// src/services/inscripcionService.ts
import { Inscripcion, CreateInscripcionPayload, UpdateInscripcionPayload } from "../types/Inscripcion";

const BASE = (process.env.NEXT_PUBLIC_API_BASE || "").replace(/\/$/, "");

// Manejo local de respuestas/errores
async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    let msg = `${res.status} ${res.statusText}`;
    try {
      const data = await res.json();
      msg = data?.error || data?.message || msg;
    } catch {
      /* si no hay JSON, usamos statusText */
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
// 🔗 ENDPOINTS DE INSCRIPCIONES
// =====================================================

// Listar inscripciones (filtros opcionales ?alumno, ?taller, ?active, ?page, ?limit)
export const getInscripciones = (params?: {
  alumno?: string;
  taller?: string;
  active?: boolean;
  page?: number;
  limit?: number;
}): Promise<Inscripcion[]> => {
  const qs = params
    ? "?" +
      Object.entries(params)
        .filter(([, v]) => v !== undefined && v !== null && v !== "")
        .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`)
        .join("&")
    : "";

  const url =  `${BASE}/api/inscripciones${qs}` ;
  return fetch(url)
    .then(handleResponse<Inscripcion[]>)
    .catch((err) => {
      console.error("getInscripciones error:", err);
      throw new Error(err?.message || "Error al conectar con el servidor.");
    });
};

// Obtener inscripción por ID
export const getInscripcionById = (id: string): Promise<Inscripcion> => {
  const url = `${BASE}/api/inscripciones/${id}`;
  return fetch(url)
    .then(handleResponse<Inscripcion>)
    .catch((err) => {
      console.error("getInscripcionById error:", err);
      throw new Error(err?.message || "Error al conectar con el servidor.");
    });
};

// Crear inscripción (respeta cupo en el backend)
export const createInscripcion = (data: CreateInscripcionPayload): Promise<Inscripcion> => {
  const url = `${BASE}/api/inscripciones`;
  return fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  })
    .then(handleResponse<Inscripcion>)
    .catch((err) => {
      console.error("createInscripcion error:", err);
      throw new Error(err?.message || "Error al conectar con el servidor.");
    });
};

// Actualizar inscripción (si cambia isActive, el back ajusta cupo)
export const updateInscripcion = (id: string, data: UpdateInscripcionPayload): Promise<Inscripcion> => {
  const url = `${BASE}/api/inscripciones/${id}`;
  return fetch(url, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  })
    .then(handleResponse<Inscripcion>)
    .catch((err) => {
      console.error("updateInscripcion error:", err);
      throw new Error(err?.message || "Error al conectar con el servidor.");
    });
};

// Cerrar inscripción (desanotar: isActive=false y libera cupo)
export const closeInscripcion = (id: string): Promise<Inscripcion> => {
  const url = `${BASE}/api/inscripciones/${id}/close`;
  return fetch(url, { method: "POST" })
    .then(handleResponse<Inscripcion>)
    .catch((err) => {
      console.error("closeInscripcion error:", err);
      throw new Error(err?.message || "Error al conectar con el servidor.");
    });
};

// Eliminar inscripción (si estaba activa, libera cupo)
export const deleteInscripcion = (id: string): Promise<void> => {
  const url = `${BASE}/api/inscripciones/${id}`;
  return fetch(url, { method: "DELETE" })
    .then(handleResponse<void>)
    .catch((err) => {
      console.error("deleteInscripcion error:", err);
      throw new Error(err?.message || "Error al conectar con el servidor.");
    });
};
