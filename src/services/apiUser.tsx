// src/services/userService.ts
import type { LoginPayload, RegisterPayload, AuthResponse, User } from "../types/User";

const BASE = (process.env.NEXT_PUBLIC_API_BASE || "").replace(/\/$/, "");

// Manejo de respuesta y errores (local a este archivo)
async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    let msg = `${res.status} ${res.statusText} - ${res.url}`;
    let parsedBody: any = undefined;
    try {
      parsedBody = await res.json();
      // preferimos error/message del backend
      msg = parsedBody?.error || parsedBody?.message || msg;
    } catch {
      // si no viene JSON, intentamos leer texto plano para dar más contexto
      try {
        const text = await res.text();
        if (text) {
          parsedBody = text;
          msg = `${msg} - ${text}`;
        }
      } catch {
        // nada más que hacer
      }
    }
    // Normalize known SMTP/Gmail auth errors so the UI doesn't expose raw SMTP traces
    try {
      const smtpAuthRegex = /535|Username and Password not accepted|BadCredentials|gsmtp/i;
      if (smtpAuthRegex.test(msg)) {
        msg = "Error sending confirmation email (SMTP authentication failed). Contact the administrator to check email credentials and provider settings.";
      }
    } catch (e) {
      // ignore
    }
    const err: any = new Error(msg);
    err.status = res.status;
    err.url = res.url;
    err.body = parsedBody;
    throw err;
  }
  if (res.status === 204) return {} as T;
  try {
    return (await res.json()) as T;
  } catch {
    const e: any = new Error("Error al parsear la respuesta del servidor.");
    e.status = res.status;
    throw e;
  }
}

// =============== ENDPOINTS DE USUARIOS ===============

// Login (bloquea si el back responde 403 por usuario no aprobado)
export const login = (payload: LoginPayload): Promise<AuthResponse> => {
  const url = `${BASE}/api/users/login` ;
  return fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  })
    .then((res) => handleResponse<AuthResponse>(res))
    .catch((err) => {
      console.error("login error:", err);
      // Re-lanzar el error original (con status/body) para que el caller pueda distinguir 403/401/etc.
      throw err;
    });
};

// Registro (queda en pending y dispara email a aprobadores)
export const register = (data: RegisterPayload): Promise<User> => {
  const url =  `${BASE}/api/users/register` ;
  console.debug("register ->", url, data);
  return fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  })
    .then((res) => handleResponse<User>(res))
    .catch((err) => {
      console.error("register error:", err);
      throw err;
    });
};

// (Opcional) Aprobación/Rechazo vía frontend (tu back usa query ?token=&action=)
// Normalmente se hace clic desde el correo, pero te lo dejo por si querés usarlo desde el panel admin.
export const approveOrRejectUser = (token: string, action: "approve" | "reject"): Promise<any> => {
  const baseUrl =`${BASE}/api/users/approve` ;
  const url = `${baseUrl}?token=${encodeURIComponent(token)}&action=${action}`;
  return fetch(url, { method: "GET" })
    .then(async (res) => {
      // este endpoint puede devolver HTML; intentamos leer texto si no hay JSON
      if (!res.ok) {
        let msg = `${res.status} ${res.statusText}`;
        try {
          const j = await res.json();
          msg = j?.error || j?.message || msg;
        } catch {
          const t = await res.text();
          if (t) msg = t;
        }
        throw new Error(msg);
      }
      try {
        return await res.json();
      } catch {
        // si no es JSON (página HTML), devolvemos texto
        return await res.text();
      }
    })
    .catch((err) => {
      console.error("approve/reject error:", err);
      throw err;
    });
};

// Listar usuarios
export const getUsers = (): Promise<User[]> => {
  const url = `${BASE}/api/users`;
  return fetch(url)
    .then((res) => handleResponse<User[]>(res))
    .catch((err) => {
      console.error("getUsers error:", err);
      throw err;
    });
};

// Obtener usuario por ID
export const getUserById = (id: string): Promise<User> => {
  const url = `${BASE}/api/users/${id}`;
  return fetch(url)
    .then((res) => handleResponse<User>(res))
    .catch((err) => {
      console.error("getUserById error:", err);
      throw err;
    });
};

// Actualizar usuario
export const updateUser = (id: string, data: Partial<User>): Promise<User> => {
  const url = `${BASE}/api/users/${id}`;
  return fetch(url, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  })
    .then((res) => handleResponse<User>(res))
    .catch((err) => {
      console.error("updateUser error:", err);
      throw err;
    });
};

// Eliminar usuario
export const deleteUser = (id: string): Promise<void> => {
  const url = `${BASE}/api/users/${id}`;
  return fetch(url, { method: "DELETE" })
    .then(() => Promise.resolve())
    .catch((err) => {
      console.error("deleteUser error:", err);
      throw err;
    });
};
