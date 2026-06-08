import { HttpErrorResponse } from '@angular/common/http';
import { environment } from '../../environments/environment';

/**
 * Traduce un error HTTP al mensaje más útil disponible. Aprovecha el cuerpo
 * ErrorResponse del backend ({ message, validationErrors }) y cubre los casos
 * de red y de credenciales inválidas.
 */
export function describeError(error: unknown): string {
  if (error instanceof HttpErrorResponse) {
    if (error.status === 0) {
      // status 0 = el navegador no recibió respuesta: backend caído, sin red, o
      // la llamada fue bloqueada por CORS. El detalle de :8081 solo aplica en dev.
      return environment.production
        ? 'No se pudo contactar al servidor. Reintentá en unos segundos; si el problema persiste, avisá al equipo.'
        : 'No se pudo contactar al servidor. ¿Está corriendo el backend en :8081?';
    }
    if (error.status === 401) {
      return 'Credenciales inválidas.';
    }
    const body = error.error;
    if (body?.validationErrors) {
      return Object.values(body.validationErrors as Record<string, string>).join(' · ');
    }
    if (body?.message) {
      return body.message as string;
    }
  }
  return 'Ocurrió un error inesperado.';
}
