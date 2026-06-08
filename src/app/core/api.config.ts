import { environment } from '../../environments/environment';

/**
 * Ruta base de la API. En desarrollo es relativa (la resuelve el proxy de
 * Angular hacia :8081, evitando CORS); en producción es la URL absoluta del
 * backend definida en environment.prod.ts.
 */
export const API_BASE = environment.apiBaseUrl;
