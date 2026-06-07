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
npm run build      # artefactos en dist/
```
