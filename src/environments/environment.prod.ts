/**
 * Configuración de producción (la que usa `ng build`). En producción no hay
 * proxy: el front es estático y debe apuntar a la URL pública del backend.
 *
 * IMPORTANTE: reemplazá la URL de abajo por la que te dio Render para el
 * backend (ej. https://ms-healthplan-xxxx.onrender.com). El sufijo lo asigna
 * Render al crear el servicio.
 */
export const environment = {
  production: true,
  apiBaseUrl: 'https://ms-healthplan.onrender.com/api/v1',
};
