/**
 * Ruta base de la API. En desarrollo se usa una ruta relativa que el proxy de
 * Angular (proxy.conf.json) redirige al backend Spring Boot en :8081, evitando
 * problemas de CORS sin tocar el servidor.
 */
export const API_BASE = '/api/v1';
