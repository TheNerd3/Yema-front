// src/services/tallerService.ts
import { Taller, CreateTallerPayload, UpdateTallerPayload } from "../types/Taller";

const BASE = (process.env.NEXT_PUBLIC_API_BASE || "").replace(/\/$/, "");

// Manejo local de respuestas y errores
async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    let msg = `${res.status} ${res.statusText}`;
    let parsedBody: any = undefined;
    let bodyText: string | undefined = undefined;

    // First try to parse JSON. If it's an empty object ({}), also try to read raw text
    try {
      parsedBody = await res.json();
      // If parsedBody looks empty, try to read text fallback via a clone
      const isEmptyObject = parsedBody && typeof parsedBody === "object" && Object.keys(parsedBody).length === 0;
      if (isEmptyObject) {
        try {
          bodyText = await res.clone().text();
          if (bodyText && bodyText.trim()) {
            parsedBody = bodyText;
          }
        } catch {
          // ignore
        }
      }
      // Prefer explicit error/message fields from JSON
      msg = (parsedBody && (parsedBody.error || parsedBody.message)) || msg;
    } catch {
      // si no viene JSON, leemos texto plano para ayudar al debug (por ejemplo HTML de error)
      try {
        bodyText = await res.text();
        if (bodyText && bodyText.trim()) {
          parsedBody = bodyText;
          msg = `${msg} - ${bodyText}`;
        }
      } catch {
        // nada más que hacer
      }
    }

    const err: any = new Error(typeof msg === "string" ? msg : String(msg));
    err.status = res.status;
    err.statusText = res.statusText;
    err.url = res.url;
    err.body = parsedBody;

    // (no console logging here - let caller decide how to handle/log errors)

    throw err;
  }

  if (res.status === 204) return {} as T;

  try {
    return (await res.json()) as T;
  } catch {
    throw new Error("Error al parsear la respuesta del servidor.");
  }
}

// =====================================================
// 🎨 ENDPOINTS DE TALLERES
// =====================================================

// 📋 Obtener todos los talleres
// NOTE: backend may return a paginated response; adjust the return type if it returns { data: Taller[], meta: {...} }
export const getTalleres = (params?: {
  q?: string;
  teacher?: string;
  page?: number;
  limit?: number;
}): Promise<Taller[]> => {
  const qs = params
    ? "?" +
      Object.entries(params)
        .filter(([, v]) => v !== undefined && v !== null && v !== "")
        .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`)
        .join("&")
    : "";

  const url = `${BASE}/api/talleres${qs}` ;
  return fetch(url)
    .then(handleResponse<Taller[]>)
    .catch((err) => {
      throw err;
    });
};

// 🔍 Obtener un taller por ID
export const getTallerById = (id: string): Promise<Taller> => {
  const url = `${BASE}/api/talleres/${id}`;
  return fetch(url)
    .then(handleResponse<Taller>)
    .catch((err) => {
      throw err;
    });
};

// ➕ Crear un nuevo taller
export const createTaller = (data: CreateTallerPayload): Promise<Taller> => {
  const url = `${BASE}/api/talleres`;
  return fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  })
    .then(handleResponse<Taller>)
    .catch((err) => {
      throw err;
    });
};

// ✏️ Actualizar taller
export const updateTaller = (id: string, data: UpdateTallerPayload): Promise<Taller> => {
  const url = `${BASE}/api/talleres/${id}`;
  return fetch(url, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  })
    .then(handleResponse<Taller>)
    .catch((err) => {
      throw err;
    });
};

// 🗑️ Eliminar taller
export const deleteTaller = (id: string): Promise<void> => {
  const url = `${BASE}/api/talleres/${id}`;
  return fetch(url, { method: "DELETE" })
    .then(handleResponse<void>)
    .catch((err) => {
      throw err;
    });
};

// 🧮 Inscribir alumno en taller (reduce cupo automáticamente)
export const inscribirAlumno = (data: { alumnoId: string; tallerId: string }): Promise<any> => {
  const url = `${BASE}/api/talleres/inscribir`;
  return fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  })
    .then(handleResponse<any>)
    .catch((err) => {
      throw err;
    });
};

// 🔁 Actualizar cantidad de inscriptos manualmente (si hiciste recalculo)
export const recalcularCupo = (id: string): Promise<any> => {
  const url = `${BASE}/api/talleres/${id}/recalcular`;
  return fetch(url, { method: "POST" })
    .then(handleResponse<any>)
    .catch((err) => {
      throw err;
    });
};
