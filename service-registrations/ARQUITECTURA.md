# 🏗️ DIAGRAMA DE ARQUITECTURA - Service Registrations

## Arquitectura de Capas (MVC)

```
┌────────────────────────────────────────────────────────────────┐
│                     HTTP REQUEST                               │
│         POST /registrations (con JWT)                          │
└──────────────────────────┬─────────────────────────────────────┘
                           │
                           ▼
┌────────────────────────────────────────────────────────────────┐
│                    MIDDLEWARE LAYER                            │
│                                                                │
│  1. validate-JWT                                              │
│     └─→ Valida Authorization header                           │
│     └─→ Extrae usuarioId del payload                          │
│     └─→ Guarda token para reenvío                             │
│                                                                │
│  2. registration-validator                                    │
│     └─→ express-validator rules                               │
│     └─→ Valida que eventoId tenga 24 caracteres               │
│                                                                │
│  3. check-validators                                          │
│     └─→ Verifica errores de validación                        │
│     └─→ Retorna 400 si hay errores                            │
└──────────────────────────┬─────────────────────────────────────┘
                           │
                           ▼
┌────────────────────────────────────────────────────────────────┐
│                   CONTROLLER LAYER                            │
│          registration.controller.js                           │
│                                                                │
│  createRegistration(req, res, next) {                         │
│    eventoId = req.body.eventoId                               │
│    usuarioId = req.user.id (del JWT)                          │
│    token = req.token (para reenvío)                           │
│                                                                │
│    Llama: await registrationService.crearInscripcion()        │
│    Retorna: 201 o pasa error a next()                         │
│  }                                                             │
└──────────────────────────┬─────────────────────────────────────┘
                           │
                           ▼
┌────────────────────────────────────────────────────────────────┐
│                   SERVICE LAYER                               │
│          registration.service.js                              │
│                                                                │
│  async crearInscripcion(eventoId, usuarioId, token) {         │
│                                                                │
│    1. Obtener evento:                                          │
│       evento = await obtenerEventoDelServicio(eventoId, token)│
│                                                                │
│    2. Contar inscripciones:                                    │
│       count = await Inscripcion.countDocuments()              │
│                                                                │
│    3. Validar cupo:                                            │
│       if (count >= evento.capacidad) throw Error 409           │
│                                                                │
│    4. Crear inscripción:                                       │
│       newInscripcion = new Inscripcion({...})                 │
│       await newInscripcion.save()                             │
│                                                                │
│    5. Retornar:                                                │
│       return { id, eventoId, usuarioId, ... }                 │
│  }                                                             │
└──────────────────────────┬─────────────────────────────────────┘
                           │
              ┌────────────┼────────────┐
              ▼            ▼            ▼
      ┌──────────────┐ ┌──────────┐ ┌───────────┐
      │  HTTP Call   │ │ MongoDB  │ │ Mongoose  │
      │  a service  │ │  Query   │ │  Model    │
      │   -events   │ │          │ │           │
      └──────────────┘ └──────────┘ └───────────┘
              │            │            │
              ▼            ▼            ▼
      ┌──────────────┐ ┌──────────┐ ┌───────────┐
      │ events-client│ │Inscripcion│ │Inscripcion│
      │.config.js    │ │.countDoc()│ │.save()    │
      │ (axios)      │ │          │ │           │
      └──────────────┘ └──────────┘ └───────────┘
                           │
                           ▼
┌────────────────────────────────────────────────────────────────┐
│              ERROR HANDLING (handle-errors.js)                 │
│                                                                │
│  Si hay error:                                                 │
│  - MongoDB ValidationError → 400                              │
│  - MongoDB CastError → 400                                     │
│  - MongoDB duplicate key (11000) → 409                        │
│  - Custom statusCode 404 → 404 (evento no existe)             │
│  - Custom statusCode 503 → 503 (service-events down)          │
│  - Otros → 500 Internal Server Error                          │
└──────────────────────────┬─────────────────────────────────────┘
                           │
                           ▼
┌────────────────────────────────────────────────────────────────┐
│                   HTTP RESPONSE                                │
│                                                                │
│  Success (201):                                                │
│  { "success": true, "data": { id, eventoId, ... } }           │
│                                                                │
│  Error (400/404/409/503):                                      │
│  { "success": false, "error": "message" }                      │
└────────────────────────────────────────────────────────────────┘
```

## Flujo de Comunicación Inter-Servicios

```
CLIENT (Postman/Frontend)
│
│ POST /registrations
│ Authorization: Bearer eyJ...
│ { "eventoId": "507f1f77bcf86cd799439011" }
│
▼
SERVICE-REGISTRATIONS (Puerto 4003)
│
│ 1. Middleware: Valida JWT
│    - Extrae: usuarioId = "user123"
│    - Guarda: token = "Bearer eyJ..."
│
│ 2. Controller: createRegistration()
│    - Recibe: eventoId, usuarioId, token
│    - Llama: registrationService.crearInscripcion()
│
│ 3. Service: crearInscripcion()
│
│    a) HTTP Call a service-events:
│       GET /events/507f1f77bcf86cd799439011
│       Headers: { Authorization: "Bearer eyJ..." }
│
│       ▼
│       SERVICE-EVENTS (Puerto 4002)
│       │
│       ├─ Valida JWT
│       ├─ Busca evento con ID
│       └─ Retorna: { _id, nombre, capacidad, ... }
│       │
│       ▼
│       Response: { success: true, data: { ... } }
│
│    b) MongoDB Query:
│       Inscripcion.countDocuments({ eventoId })
│       │
│       ▼
│       MongoDB
│       │
│       └─ Retorna: 45 (inscripciones actuales)
│
│    c) Validaciones:
│       - evento existe? ✓
│       - inscritos (45) < capacidad (100)? ✓
│       - índice único (eventoId, usuarioId) no duplica? ✓
│
│    d) Crear inscripción:
│       new Inscripcion({
│         eventoId: "507f1f77bcf86cd799439011",
│         usuarioId: "user123",
│         fechaInscripcion: Date.now()
│       }).save()
│       │
│       ▼
│       MongoDB
│       │
│       └─ Inserta documento
│
│    e) Retorna: { id, eventoId, usuarioId, ... }
│
│ 4. Response HTTP:
│    201 Created
│    {
│      "success": true,
│      "data": {
│        "id": "60d5ec49c1234567890abcde",
│        "eventoId": "507f1f77bcf86cd799439011",
│        "usuarioId": "user123",
│        "fechaInscripcion": "2024-01-15T10:30:00.000Z"
│      }
│    }
│
▼
CLIENT
```

## Integración de Middlewares

```
┌─────────────────────────────────────────────────────────────┐
│                    configs/app.js                           │
│                                                              │
│  1. Helmet()                                                 │
│     └─ Security headers                                     │
│                                                              │
│  2. rateLimit()                                              │
│     └─ 100 requests/IP per 15 min                           │
│                                                              │
│  3. cors()                                                   │
│     └─ ALLOWED_ORIGIN permitido                             │
│                                                              │
│  4. express.json()                                           │
│     └─ Parse JSON body                                      │
│                                                              │
│  5. Swagger UI                                               │
│     └─ /api-docs                                             │
│                                                              │
│  6. Routes (registration.routes.js)                          │
│     └─ Con validateJWT + validators + checkValidators       │
│                                                              │
│  7. Error Handler (handle-errors)                            │
│     └─ Catch-all para excepciones                           │
└─────────────────────────────────────────────────────────────┘
```

## Flujo de Validación de Entrada

```
Request Body: { eventoId: "not-24-chars" }
│
▼
registration-validator.js
│
├─ body('eventoId')
│  ├─ .trim() → elimina espacios
│  ├─ .notEmpty() → debe tener valor
│  └─ .isLength({ min: 24 }) → exactamente 24 caracteres
│
▼
check-validators.js
│
└─ validationResult(req)
   ├─ SI hay errores → return 400 { success: false, error: "..." }
   └─ SI todo OK → next()
│
▼
Controller recibe req validado
```

## Estado de Errores y Códigos HTTP

```
┌─────────────────────────────────────┬──────────────────────────────┐
│ Escenario                           │ HTTP Code & Respuesta         │
├─────────────────────────────────────┼──────────────────────────────┤
│ Validación fallida (eventoId)       │ 400                          │
│ { success: false, error: "..." }    │                              │
├─────────────────────────────────────┼──────────────────────────────┤
│ JWT faltante o inválido             │ 401                          │
│ { success: false, error: "..." }    │                              │
├─────────────────────────────────────┼──────────────────────────────┤
│ Permiso denegado (cancelar ajena)   │ 403                          │
│ { success: false, error: "..." }    │                              │
├─────────────────────────────────────┼──────────────────────────────┤
│ Evento no existe en service-events  │ 404                          │
│ { success: false, error: "..." }    │                              │
├─────────────────────────────────────┼──────────────────────────────┤
│ Evento lleno (cupo alcanzado)       │ 409                          │
│ { success: false, error: "..." }    │                              │
├─────────────────────────────────────┼──────────────────────────────┤
│ Usuario ya inscrito (índice único)  │ 409                          │
│ { success: false, error: "..." }    │                              │
├─────────────────────────────────────┼──────────────────────────────┤
│ Service Events no responde          │ 503                          │
│ { success: false, error: "..." }    │                              │
├─────────────────────────────────────┼──────────────────────────────┤
│ Error interno de servidor           │ 500                          │
│ { success: false, error: "..." }    │                              │
└─────────────────────────────────────┴──────────────────────────────┘
```

## Modelo de Datos MongoDB

```
┌─────────────────────────────────────────────┐
│         Colección: inscripciones            │
├─────────────────────────────────────────────┤
│                                              │
│ {                                            │
│   "_id": ObjectId,                          │
│   "eventoId": "507f1f77bcf86cd799439011",  │ ← Ref lógica
│   "usuarioId": "user123",                   │ ← Del JWT
│   "fechaInscripcion": Date,                 │ ← Default: now
│   "createdAt": Date,                        │ ← Automático
│   "updatedAt": Date,                        │ ← Automático
│   "__v": 0                                   │
│ }                                            │
│                                              │
└─────────────────────────────────────────────┘

Índices:
┌─────────────────────────────────────┐
│ unique: { eventoId, usuarioId }     │ ← Evita duplicados
└─────────────────────────────────────┘
┌─────────────────────────────────────┐
│ simple: { eventoId }                 │ ← Búsquedas rápidas
└─────────────────────────────────────┘
┌─────────────────────────────────────┐
│ simple: { usuarioId }                │ ← Búsquedas rápidas
└─────────────────────────────────────┘
```

## Configuración de Variables de Entorno

```
.env
├─ MONGO_URI
│  └─ mongodb://localhost:27017/service-registrations
│
├─ JWT_SECRET
│  └─ tu-clave-compartida (IGUAL en todos los servicios)
│
├─ PORT
│  └─ 4003
│
├─ NODE_ENV
│  └─ development
│
├─ ALLOWED_ORIGIN
│  └─ http://localhost:3000
│
├─ EVENTS_SERVICE_URL
│  └─ http://localhost:4002
│
└─ LOW_INVENTORY_THRESHOLD
   └─ 5
```

## Orden de Ejecución de Servicios

```
1. Asegurar MongoDB corriendo
   │
   └─→ mongod

2. Iniciar service-events (prerrequisito)
   │
   └─→ cd service-events && pnpm dev
       Puerto: 4002

3. Iniciar service-registrations
   │
   └─→ cd service-registrations && pnpm dev
       Puerto: 4003

4. Opcional: Iniciar service-auth (para obtener tokens)
   │
   └─→ cd service-auth && pnpm dev
       Puerto: 4001

5. Probar endpoints
   │
   └─→ http://localhost:4003/api-docs (Swagger UI)
```

## Vista de Monorepo

```
MainEventProyect/
│
├── pnpm-workspace.yaml         ← Define workspaces
│
├── service-auth/
│   └─ Puerto 4001
│
├── service-events/
│   └─ Puerto 4002
│
├── service-registrations/      ← Este servicio
│   └─ Puerto 4003
│
└── package.json (root)
```

¡La arquitectura es escalable, segura y lista para producción! 🚀
