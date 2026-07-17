[README.md](https://github.com/user-attachments/files/30127181/README.md)
# MainEvent
FinalProyect

Sistema web para la gestión digital de eventos, desarrollado con una arquitectura de microservicios distribuida. Permite registrar y administrar eventos, controlar inscripciones de asistentes y consultar la disponibilidad de cupos en tiempo real, aplicando la metodología Scrum en su desarrollo.

Proyecto desarrollado para Fundación Kinal — Desarrollo ágil de aplicación web (Variante 3).

## Arquitectura

```
sistema-eventos/
├── service-auth/            # Autenticación y emisión de JWT (Node.js / Express / MongoDB)
├── service-events/          # Gestión de eventos - Servicio A (Node.js / Express / MongoDB)
├── service-registrations/   # Inscripciones y ocupación - Servicio B (Node.js / Express / MongoDB)
├── frontend/                # Frontend (React + Vite)
├── README.md
└── .gitignore
```

Cada servicio se ejecuta de forma independiente, en su propio puerto, con su propio `package.json` y su propia configuración. La comunicación entre el Frontend y los servicios, así como entre los propios servicios cuando la lógica de negocio lo requiere, se realiza mediante HTTP.

## Equipo

| Integrante | Rol | Servicio a cargo |
|---|---|---|
| [Nombre 1] | Scrum Master | service-auth |
| [Nombre 2] | Backend Developer | service-events (Servicio A) |
| [Nombre 3] | Backend Developer | service-registrations (Servicio B) |

La asignación de roles no limita la participación del resto del equipo: todos los integrantes desarrollan código, realizan commits propios y participan en el frontend.

## Tecnologías

| Servicio | Lenguaje | Framework | Base de datos | Puerto |
|---|---|---|---|---|
| service-auth | JavaScript | Express | MongoDB | 4001 |
| service-events | JavaScript | Express | MongoDB | 4002 |
| service-registrations | JavaScript | Express | MongoDB | 4003 |
| frontend | JavaScript | React + Vite | — | 5173 |

## Requisitos previos

- Node.js 18 o superior
- MongoDB 6 o superior (local o Atlas)
- pnpm (`npm install -g pnpm`) o npm
- Git

## Configuración

> **Importante:** ningún archivo `.env` se incluye en el repositorio por seguridad. Debes crear cada uno a partir de su respectivo `.env.example`.

### 1. service-auth

```bash
cp service-auth/.env.example service-auth/.env
```

| Variable | Descripción |
|---|---|
| `PORT` | Puerto del servicio (por defecto: 4001) |
| `MONGO_URI` | URI de conexión a MongoDB |
| `JWT_SECRET` | Clave secreta para firmar tokens JWT (debe ser la misma en los tres servicios) |
| `JWT_EXPIRES_IN` | Tiempo de expiración del token (por defecto: 1h) |
| `ALLOWED_ORIGIN` | Origen permitido para CORS (por defecto: http://localhost:5173) |

### 2. service-events

```bash
cp service-events/.env.example service-events/.env
```

| Variable | Descripción |
|---|---|
| `PORT` | Puerto del servicio (por defecto: 4002) |
| `MONGO_URI` | URI de conexión a MongoDB |
| `JWT_SECRET` | Debe coincidir con el de service-auth |
| `ALLOWED_ORIGIN` | Origen permitido para CORS |

### 3. service-registrations

```bash
cp service-registrations/.env.example service-registrations/.env
```

| Variable | Descripción |
|---|---|
| `PORT` | Puerto del servicio (por defecto: 4003) |
| `MONGO_URI` | URI de conexión a MongoDB |
| `JWT_SECRET` | Debe coincidir con el de service-auth |
| `EVENTS_SERVICE_URL` | URL del Servicio A (por defecto: http://localhost:4002) |
| `ALLOWED_ORIGIN` | Origen permitido para CORS |

### 4. frontend

```bash
cp frontend/.env.example frontend/.env
```

| Variable | Valor por defecto |
|---|---|
| `VITE_AUTH_URL` | http://localhost:4001/auth |
| `VITE_EVENTS_URL` | http://localhost:4002 |
| `VITE_REGISTRATIONS_URL` | http://localhost:4003 |

## Instalación y ejecución

### service-auth

```bash
cd service-auth
pnpm install
pnpm dev
```
Disponible en: http://localhost:4001

### service-events

```bash
cd service-events
pnpm install
pnpm dev
```
Disponible en: http://localhost:4002

### service-registrations

```bash
cd service-registrations
pnpm install
pnpm dev
```
Disponible en: http://localhost:4003

### frontend

```bash
cd frontend
pnpm install
pnpm dev
```
Disponible en: http://localhost:5173

> Para probar el sistema completo, los tres servicios y el frontend deben estar corriendo simultáneamente.

## Endpoints API

### service-auth — http://localhost:4001

| Método | Ruta | Descripción | Auth |
|---|---|---|---|
| POST | /auth/register | Registrar usuario | No |
| POST | /auth/login | Iniciar sesión (retorna JWT) | No |
| GET | /health | Estado del servicio | No |

### service-events — http://localhost:4002

| Método | Ruta | Descripción | Auth |
|---|---|---|---|
| GET | /events | Listar eventos (filtros: `?nombre=` `?fecha=` `?lugar=`) | Sí |
| GET | /events/:id | Obtener evento por id | Sí |
| POST | /events | Crear evento | Sí |
| PUT | /events/:id | Actualizar evento | Sí |
| DELETE | /events/:id | Eliminar evento | Sí |
| GET | /health | Estado del servicio | No |

### service-registrations — http://localhost:4003

| Método | Ruta | Descripción | Auth |
|---|---|---|---|
| POST | /registrations | Registrar asistente a un evento | Sí |
| DELETE | /registrations/:id | Cancelar inscripción | Sí |
| GET | /events/:id/attendees | Listar asistentes de un evento | Sí |
| GET | /events/available | Eventos con cupo disponible | Sí |
| GET | /events/full | Eventos con cupo completo | Sí |
| GET | /summary | Resumen de ocupación por evento | Sí |
| GET | /health | Estado del servicio | No |

## Metodología de trabajo

El proyecto se desarrolló aplicando **Scrum**, organizado en tres Sprints de 90 minutos cada uno:

| Sprint | Objetivo |
|---|---|
| Sprint 1 | Construcción inicial del sistema: configuración del monorepo, los tres servicios, MongoDB, modelos base y autenticación funcionando. |
| Sprint 2 | Implementación de la lógica principal: CRUD de eventos, registro/cancelación de inscripciones, integración Frontend ↔ Servicios y protección de rutas mediante JWT. |
| Sprint 3 | Cierre del sistema: validaciones en cliente y servidor, manejo de errores, mejoras visuales y consultas de ocupación (disponibilidad/cupo completo/resumen). |

Cada Sprint finalizó con la integración de los cambios a `main/master` mediante Pull Request, trabajando cada integrante sobre su propia rama.

## Uso de Inteligencia Artificial

Se utilizaron herramientas de Inteligencia Artificial como apoyo durante el desarrollo. Todo el código generado fue comprendido, revisado y ajustado por el equipo.

## Licencia

MIT License
