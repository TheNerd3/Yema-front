// src/services/teacherService.ts
import { Maestro, CreateMaestroPayload, UpdateMaestroPayload } from "../types/Maestro";

const BASE = (process.env.NEXT_PUBLIC_API_BASE || "").replace(/\/$/, "");

// Función interna para manejar respuestas y errores
async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    let msg = `${res.status} ${res.statusText}`;
    try {
      const data = await res.json();
      msg = data?.error || data?.message || msg;
    } catch {
      // si no viene JSON, dejamos el statusText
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
// 🔹 ENDPOINTS DE TEACHERS
// =====================================================

// 📋 Obtener todos los teachers
export const getTeachers = (): Promise<Maestro[]> => {
  const url = `${BASE}/api/teachers`;
  return fetch(url)
    .then(handleResponse<Maestro[]>)
    .catch((err) => {
      console.error("getTeachers error:", err);
      throw new Error(err?.message || "Error al conectar con el servidor.");
    });
};

// 🔍 Obtener un teacher por ID
export const getTeacherById = (id: string): Promise<Maestro> => {
  const url = `${BASE}/api/teachers/${id}`;
  return fetch(url)
    .then(handleResponse<Maestro>)
    .catch((err) => {
      console.error("getTeacherById error:", err);
      throw new Error(err?.message || "Error al conectar con el servidor.");
    });
};

// ➕ Crear un nuevo teacher
export const createTeacher = (data: CreateMaestroPayload): Promise<Maestro> => {
  const url = `${BASE}/api/teachers`;
  return fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  })
    .then(handleResponse<Maestro>)
    .catch((err) => {
      console.error("createTeacher error:", err);
      throw new Error(err?.message || "Error al conectar con el servidor.");
    });
};

// ✏️ Actualizar teacher
export const updateTeacher = (id: string, data: UpdateMaestroPayload): Promise<Maestro> => {
  const url = `${BASE}/api/teachers/${id}`;
  return fetch(url, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  })
    .then(handleResponse<Maestro>)
    .catch((err) => {
      console.error("updateTeacher error:", err);
      throw new Error(err?.message || "Error al conectar con el servidor.");
    });
};

// 🗑️ Eliminar teacher
export const deleteTeacher = (id: string): Promise<void> => {
  const url = `${BASE}/api/teachers/${id}`;
  return fetch(url, { method: "DELETE" })
    .then(handleResponse<void>)
    .catch((err) => {
      console.error("deleteTeacher error:", err);
      throw new Error(err?.message || "Error al conectar con el servidor.");
    });
};
