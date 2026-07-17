# Service Auth

Microservicio de autenticación basado en Node.js, Express y MongoDB con JWT (JSON Web Tokens).

## Características

- ✅ Registro de usuarios con validación de email único
- ✅ Login con JWT
- ✅ Contraseñas cifradas con Argon2
- ✅ Middleware de validación JWT reutilizable
- ✅ Manejo centralizado de errores
- ✅ CORS habilitado
- ✅ Health check para Docker

## Requisitos

- Node.js 16+
- MongoDB 5.0+
- pnpm (gestor de paquetes)

## Instalación

```bash
# Instalar dependencias (desde la raíz del monorepo)
pnpm install -r

# O desde la carpeta del servicio
cd service-auth
pnpm install
```

## Configuración

1. Crear archivo `.env` basado en `.env.example`:

```bash
cp .env.example .env
```

2. Configurar las variables de entorno:
   - `MONGO_URI`: URL de conexión a MongoDB
   - `JWT_SECRET`: Clave secreta para firmar JWT (cambiar en producción)
   - `JWT_EXPIRES_IN`: Tiempo de expiración del token (ej: 24h, 7d)
   - `PORT`: Puerto del servidor (default: 4001)
   - `NODE_ENV`: Ambiente (development, production)

## Desarrollo

```bash
# Ejecutar en modo desarrollo (con nodemon)
pnpm dev

# Ejecutar en producción
pnpm start
```

## API Endpoints

### Autenticación

#### POST /auth/register
Registrar un nuevo usuario.

**Request:**
```json
{
  "nombre": "Juan Pérez",
  "correo": "juan@example.com",
  "password": "SecurePassword123"
}
```

**Response (201):**
```json
{
  "success": true,
  "data": {
    "usuario": {
      "_id": "507f1f77bcf86cd799439011",
      "nombre": "Juan Pérez",
      "correo": "juan@example.com",
      "createdAt": "2024-01-15T10:30:00Z",
      "updatedAt": "2024-01-15T10:30:00Z"
    }
  }
}
```

**Errores:**
- `400`: Datos inválidos o validación fallida
- `409`: Email ya registrado

#### POST /auth/login
Iniciar sesión y obtener JWT.

**Request:**
```json
{
  "correo": "juan@example.com",
  "password": "SecurePassword123"
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "usuario": {
      "_id": "507f1f77bcf86cd799439011",
      "nombre": "Juan Pérez",
      "correo": "juan@example.com"
    }
  }
}
```

**Errores:**
- `400`: Datos inválidos
- `401`: Credenciales inválidas

#### GET /health
Health check para Docker/orquestadores.

**Response (200):**
```json
{
  "status": "ok"
}
```

## Uso del Middleware JWT

Importar y usar en otros servicios:

```javascript
const { validarJWT } = require('@service-auth/middlewares/validarJWT');

router.get('/protected-route', validarJWT, (req, res) => {
  // req.user contiene { id, correo }
  res.json({ message: 'Ruta protegida', user: req.user });
});
```

## Estructura de Carpetas

```
service-auth/
├── configs/              # Configuración (DB, variables de entorno)
├── helpers/              # Funciones auxiliares (JWT, hashing, respuestas)
├── middlewares/          # Middlewares (validación JWT, errorHandler, validación campos)
├── src/
│   ├── models/           # Modelos Mongoose
│   ├── controllers/       # Lógica de negocio
│   └── routes/           # Definición de rutas
├── utils/                # Utilidades (errores personalizados, logger)
├── .env.example          # Variables de entorno de ejemplo
├── .gitignore            # Archivos ignorados por git
├── index.js              # Punto de entrada
├── package.json          # Dependencias
└── README.md             # Este archivo
```

## Notas de Seguridad

- Cambiar `JWT_SECRET` en producción
- Usar HTTPS en producción
- Configurar `CORS_ORIGIN` apropiadamente
- Usar variables de entorno seguros
- No exponer contraseñas en respuestas

## Licencia

MIT
