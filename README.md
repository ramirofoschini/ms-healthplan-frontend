# ms-healthplan-frontend

Front del MVP de **HealthPlan**, la herramienta interna para tasar y vender planes de obra social. Es el cliente web del backend [ms-healthplan](../ms-healthplan) (Spring Boot).

Permite, sobre un único inicio de sesión, **ver el catálogo de planes**, **cargar clientes con su grupo familiar** y **simular cotizaciones** con el desglose por integrante.

## Stack

- **Angular 20** (standalone components + signals)
- TypeScript · CSS plano (sin librerías de UI)
- HttpClient con interceptor para autenticación HTTP Basic

## Requisitos

- Node 20+ y npm
- El backend **ms-healthplan** corriendo en `http://localhost:8081` (ver su README).
  El front lo consume a través de un proxy de desarrollo, así que **no hace falta configurar CORS**.

## Cómo correr

```bash
npm install
npm start          # ng serve en http://localhost:4200
```

El proxy (`proxy.conf.json`) redirige todo lo que empiece con `/api` al backend en `:8081`.

### Login

La app usa la autenticación HTTP Basic del backend. Con la semilla de desarrollo:

- Usuario: `admin`
- Contraseña: `1234`

Las credenciales se guardan en `sessionStorage` (sobreviven a un F5, no al cierre del navegador). No es un esquema seguro para producción; alcanza para la herramienta interna.

## Vistas

| Ruta          | Descripción                                                        |
|---------------|--------------------------------------------------------------------|
| `/login`      | Ingreso. Valida las credenciales contra el backend.                |
| `/quote`      | Cotizador: elige plan + cliente, simula y muestra el desglose.     |
| `/plans`      | Catálogo de planes (lectura).                                      |
| `/customers`  | Listado y alta de clientes con su grupo familiar.                  |

> Para cotizar, el backend necesita al menos **un plan activo con precios cargados** (por franja etaria) y **un cliente**. El alta de planes/precios es de rol `ADMIN`/`SUPERVISOR` y por ahora se hace desde la API (Swagger en `:8081/swagger-ui/index.html`).

## Estructura

```
src/app/
  core/
    models/        interfaces que espejan los DTOs del backend
    services/      un servicio por recurso (plans, customers, quotes, age-bands)
    auth/          AuthService, interceptor (Basic + 401) y guard de rutas
    api-error.ts   traducción de errores HTTP a mensajes legibles
  features/        login, quote, plans, customers (lazy-loaded)
  layout/          shell con navbar (rutas internas protegidas)
```

## Build de producción

```bash
npm run build      # artefactos en dist/ms-healthplan-frontend/browser
```

En producción **no hay proxy**: el build usa `src/environments/environment.prod.ts`, que apunta a la URL absoluta del backend.

## Deploy (Render Static Site)

El front se despliega como **Static Site** en Render (mismo proveedor que el backend). Pasos:

1. **Apuntar al backend.** Editá `src/environments/environment.prod.ts` y poné en `apiBaseUrl` la URL pública de tu backend en Render (ej. `https://ms-healthplan-xxxx.onrender.com/api/v1`). Se fija en build time.

2. **Subir este repo a GitHub** (Render despliega desde Git):
   ```bash
   git remote add origin <url-del-repo-en-github>
   git push -u origin master
   ```

3. **Crear el sitio en Render.** New → **Blueprint** (detecta el `render.yaml`) o New → **Static Site** con:
   - Build Command: `npm ci && npm run build`
   - Publish Directory: `dist/ms-healthplan-frontend/browser`
   - Rewrite rule: `/*` → `/index.html` (ya viene en `render.yaml`)

   Render te dará una URL tipo `https://ms-healthplan-frontend.onrender.com`.

4. **Habilitar CORS en el backend.** En el servicio del **backend** en Render, agregá la variable de entorno:
   ```
   CORS_ALLOWED_ORIGINS = https://<tu-front>.onrender.com
   ```
   y **redesplegá el backend** (el perfil `prod` no tiene default: sin esta variable la app no arranca). El cambio de CORS vive en la rama `feat-cors` del backend.

> Orden práctico: como las URLs se conocen recién al crear cada servicio, suele hacerse en dos pasadas — primero desplegás, anotás las URLs, completás `environment.prod.ts` (front) y `CORS_ALLOWED_ORIGINS` (backend), y volvés a desplegar.
