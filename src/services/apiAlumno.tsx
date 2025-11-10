// src/services/alumnoService.ts
import { Alumno, CreateAlumnoPayload, UpdateAlumnoPayload } from "../types/Alumno";

const BASE = (process.env.NEXT_PUBLIC_API_BASE || "").replace(/\/$/, "");

// Manejo de respuestas y errores
async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    let msg = `${res.status} ${res.statusText}`;
    try {
      const data = await res.json();
      msg = data?.error || data?.message || msg;
    } catch {
      // si no viene JSON, usamos el statusText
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
// 👩‍🎓 ENDPOINTS DE ALUMNOS
// =====================================================

// 📋 Obtener todos los alumnos
export const getAlumnos = async (): Promise<Alumno[]> => {
  const url = `${BASE}/api/alumnos`;
  try {
    console.debug("getAlumnos -> fetch", { url, method: "GET" });
    const res = await fetch(url);
    console.debug("getAlumnos -> response status", res.status, res.statusText);
    try {
      const clone = res.clone();
      const ct = clone.headers.get("content-type") || "";
      if (ct.includes("application/json")) {
        const body = await clone.json();
        console.debug("getAlumnos -> response body (json)", body);
      } else {
        const text = await clone.text();
        console.debug("getAlumnos -> response body (text)", text);
      }
    } catch (e) {
      console.debug("getAlumnos -> failed to read response body for debug", e);
    }

    return await handleResponse<Alumno[]>(res);
  } catch (err: any) {
    console.error("getAlumnos error:", err);
    throw new Error(err?.message || "Error al conectar con el servidor.");
  }
};

// 🔍 Obtener alumno por ID
export const getAlumnoById = async (id: string): Promise<Alumno> => {
  const url = `${BASE}/api/alumnos/${id}`;
  try {
    console.debug("getAlumnoById -> fetch", { url, method: "GET", id });
    const res = await fetch(url);
    console.debug("getAlumnoById -> response status", res.status, res.statusText);
    try {
      const clone = res.clone();
      const ct = clone.headers.get("content-type") || "";
      if (ct.includes("application/json")) {
        const body = await clone.json();
        console.debug("getAlumnoById -> response body (json)", body);
      } else {
        const text = await clone.text();
        console.debug("getAlumnoById -> response body (text)", text);
      }
    } catch (e) {
      console.debug("getAlumnoById -> failed to read response body for debug", e);
    }

    return await handleResponse<Alumno>(res);
  } catch (err: any) {
    console.error("getAlumnoById error:", err);
    throw new Error(err?.message || "Error al conectar con el servidor.");
  }
};

// ➕ Crear alumno
export const createAlumno = (data: CreateAlumnoPayload): Promise<Alumno> => {
  const url = `${BASE}/api/alumnos`;
  return fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  })
    .then(handleResponse<Alumno>)
    .catch((err) => {
      console.error("createAlumno error:", err);
      throw new Error(err?.message || "Error al conectar con el servidor.");
    });
};

// ✏️ Actualizar alumno
export const updateAlumno = (id: string, data: UpdateAlumnoPayload): Promise<Alumno> => {
  const url = `${BASE}/api/alumnos/${id}`;
  return fetch(url, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  })
    .then(handleResponse<Alumno>)
    .catch((err) => {
      console.error("updateAlumno error:", err);
      throw new Error(err?.message || "Error al conectar con el servidor.");
    });
};

// 🗑️ Eliminar alumno
export const deleteAlumno = (id: string): Promise<void> => {
  const url = `${BASE}/api/alumnos/${id}` ;
  return fetch(url, { method: "DELETE" })
    .then(handleResponse<void>)
    .catch((err) => {
      console.error("deleteAlumno error:", err);
      throw new Error(err?.message || "Error al conectar con el servidor.");
    });
};
