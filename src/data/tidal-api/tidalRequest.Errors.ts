import axios from "axios";

/**
 * Tipos y utilidades de errores para el cliente de Tidal,
 * siguiendo el patrón Result con la mínima implementación necesaria.
 */

export type TidalErrorType = "http" | "timeout" | "network" | "unknown";

export class TidalApiError extends Error {
  public readonly type: TidalErrorType;
  public readonly status?: number;
  public readonly code?: string;
  public readonly details?: unknown;

  constructor(opts: {
    type: TidalErrorType;
    message: string;
    status?: number;
    code?: string;
    details?: unknown;
  }) {
    super(opts.message);
    this.name = "TidalApiError";
    this.type = opts.type;
    if (opts.status !== undefined) this.status = opts.status;
    if (opts.code !== undefined) this.code = opts.code;
    if (opts.details !== undefined) this.details = opts.details;
  }
}

export type Result<T> =
  | { ok: true; data: T }
  | { ok: false; error: TidalApiError };

/**
 * Normaliza errores provenientes de Axios/Tidal en una instancia TidalApiError.
 * Cobertura mínima y suficiente sin sobreingeniería.
 */
export function handleAxiosError(error: unknown): TidalApiError {
  if (axios.isAxiosError(error)) {
    const ax = error;

    // Timeout
    if (ax.code === "ECONNABORTED") {
      return new TidalApiError({
        type: "timeout",
        message: "La solicitud excedió el tiempo de espera.",
      });
    }

    // Network (sin respuesta)
    if (ax.request && !ax.response) {
      return new TidalApiError({
        type: "network",
        message: "No hay conexión con el servicio de Tidal.",
      });
    }

    // HTTP con respuesta
    if (ax.response) {
      const status = ax.response.status;
      const data = ax.response.data;
      const statusText = ax.response.statusText || "Error HTTP";

      let message = statusText;
      if (status === 401) {
        message = "Acceso no autorizado. Verifica el token de Tidal.";
      } else if (status === 403) {
        message = "Acceso denegado.";
      } else if (status === 404) {
        message = "Recurso no encontrado.";
      } else if (status >= 500) {
        message = "Servicio de Tidal no disponible temporalmente.";
      }

      const details = data?.errors ?? data;
      return new TidalApiError({
        type: "http",
        status,
        message,
        details,
      });
    }
  }

  // Caso desconocido / no Axios
  const msg =
    (error as any)?.message ||
    "Ocurrió un error inesperado al comunicarse con Tidal.";
  return new TidalApiError({
    type: "unknown",
    message: msg,
  });
}
