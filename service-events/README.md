# service-events

Microservicio de gestión de eventos para MainEvent.

## Estructura

- configs/: configuración de la app, base de datos, CORS, seguridad y documentación Swagger.
- middlewares/: validación de JWT, validación de campos y manejo de errores.
- src/events/: modelo, servicio, controlador y rutas del recurso Evento.

## Variables de entorno

Copiar el ejemplo:

```bash
cp .env.example .env
```

## Instalar y correr

```bash
pnpm install
pnpm dev
```

## Endpoints

- GET /health
- GET /events
- GET /events/:id
- POST /events
- PUT /events/:id
- DELETE /events/:id

El healthcheck es público. El resto de rutas de negocio requieren JWT.
