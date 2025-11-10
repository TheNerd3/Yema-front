// src/services/cuotaService.ts
import { Cuota, CreateCuotaPayload, UpdateCuotaPayload } from "../types/Cuota";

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
// � ENDPOINTS DE CUOTAS
// =====================================================

// Listar cuotas (filtros opcionales ?alumno, ?inscripcion, ?status, ?year, ?month, ?page, ?limit)
export const getCuotas = (params?: {
  alumno?: string;
  inscripcion?: string;
  status?: string;
  periodYear?: number;
  periodMonth?: number;
  page?: number;
  limit?: number;
}): Promise<Cuota[]> => {
  const qs = params
    ? "?" +
      Object.entries(params)
        .filter(([, v]) => v !== undefined && v !== null && v !== "")
        .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`)
        .join("&")
    : "";

  const url =  `${BASE}/api/cuotas${qs}` ;
  return fetch(url)
    .then(handleResponse<Cuota[]>)
    .catch((err) => {
      console.error("getCuotas error:", err);
      throw new Error(err?.message || "Error al conectar con el servidor.");
    });
};

// Obtener cuota por ID
export const getCuotaById = (id: string): Promise<Cuota> => {
  const url = `${BASE}/api/cuotas/${id}`;
  return fetch(url)
    .then(handleResponse<Cuota>)
    .catch((err) => {
      console.error("getCuotaById error:", err);
      throw new Error(err?.message || "Error al conectar con el servidor.");
    });
};

// Crear cuota
export const createCuota = (data: CreateCuotaPayload): Promise<Cuota> => {
  const url = `${BASE}/api/cuotas`;
  return fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  })
    .then(handleResponse<Cuota>)
    .catch((err) => {
      console.error("createCuota error:", err);
      throw new Error(err?.message || "Error al conectar con el servidor.");
    });
};

// Actualizar cuota
export const updateCuota = (id: string, data: UpdateCuotaPayload): Promise<Cuota> => {
  const url = `${BASE}/api/cuotas/${id}`;
  return fetch(url, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  })
    .then(handleResponse<Cuota>)
    .catch((err) => {
      console.error("updateCuota error:", err);
      throw new Error(err?.message || "Error al conectar con el servidor.");
    });
};

// Marcar cuota como pagada (si el backend expone este endpoint)
export const payCuota = (id: string, data?: { paidAt?: string; paymentMethod?: string; receiptUrl?: string }): Promise<Cuota> => {
  const url = `${BASE}/api/cuotas/${id}/pay`;
  return fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data || {}),
  })
    .then(handleResponse<Cuota>)
    .catch((err) => {
      console.error("payCuota error:", err);
      throw new Error(err?.message || "Error al conectar con el servidor.");
    });
};

// Eliminar cuota
export const deleteCuota = (id: string): Promise<void> => {
  const url = `${BASE}/api/cuotas/${id}`;
  return fetch(url, { method: "DELETE" })
    .then(handleResponse<void>)
    .catch((err) => {
      console.error("deleteCuota error:", err);
      throw new Error(err?.message || "Error al conectar con el servidor.");
    });
};

// Construye la URL que redirige al backend para iniciar el flujo de pago
// El backend (redirectToPayment) hace un res.redirect(302) hacia MercadoPago
export const getPaymentRedirectUrl = (id: string): string => {
  return `${BASE}/api/cuotas/${encodeURIComponent(id)}/redirect`;
};
