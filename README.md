# TIEMPOAPP

**Banco de tiempo**: una plataforma donde el tiempo dedicado a ayudar a otros es la unidad de valor — sin dinero de por medio. Un usuario presta una hora de su habilidad (clases, soporte técnico, diseño, jardinería...) y gana una hora de crédito para recibir ayuda de alguien más.

🔗 **Demo en vivo:** [tiempoapp-frontend.onrender.com](https://tiempoapp-frontend.onrender.com)
🔧 **API:** [tiempoapp-backend.onrender.com/api/health](https://tiempoapp-backend.onrender.com/api/health)

> Desplegado en el plan gratuito de Render: el backend se "duerme" tras ~15 min de inactividad y la primera carga tras ese período puede tardar 30–50s en responder mientras arranca de nuevo.

---

## Descripción

Proyecto académico de la Carrera de Ingeniería de Sistemas, Universidad Privada Franz Tamayo (UNIFRANZ), materia Programación Gráfica y Multimedia I (PGM-611, Paralelo 2), 6to semestre, docente Richard Jiménez Velasco, Gestión Académica I-2026.

## Funcionalidades principales

- **Autenticación** con JWT: registro (con bono de bienvenida de horas) e inicio de sesión.
- **Publicaciones de servicios**: crear, editar, filtrar por habilidad/ciudad/texto y eliminar ofertas de intercambio, con foto y ubicación en mapa opcionales.
- **Créditos de tiempo**: transferencias atómicas entre usuarios y un historial de movimientos.
- **Calificaciones**: puntaje de 1 a 5 y comentario por transacción, con promedio por usuario.
- **Perfil**: datos personales, habilidades, avatar (vía Cloudinary) y cambio de contraseña.
- **Mapa interactivo** (Leaflet + OpenStreetMap): vista de lista o mapa de las publicaciones activas, centrada en Cochabamba.
- **Chatbot asistente con IA** (Groq): responde preguntas sobre la plataforma, con límite de uso por usuario.

## Stack tecnológico

| Área | Tecnologías |
|---|---|
| Frontend | React 19, Vite, Tailwind CSS v4, React Router, Axios |
| Backend | Node.js, Express, Socket.io |
| Base de datos | PostgreSQL + Sequelize (ORM y migraciones) |
| Autenticación | JWT + bcryptjs |
| IA | Groq (API compatible con OpenAI), modelo `openai/gpt-oss-20b` |
| Mapas | React Leaflet + teselas de OpenStreetMap (sin dependencias de pago) |
| Multimedia | Cloudinary (avatares y fotos de publicaciones) |
| Testing | Vitest + React Testing Library (frontend) · Jest + Supertest (backend) |
| Despliegue | Render (Blueprint: Postgres + servicio web + sitio estático) |

## Arquitectura y estructura del repositorio

```
tiempoapp/
├── client/                  # Frontend React + Vite
│   └── src/
│       ├── components/      # Formularios, AppShell, tarjetas, mapa, chatbot
│       ├── context/         # AuthContext
│       ├── pages/           # Home, Registro, Login, Perfil, Créditos, Publicaciones, Calificaciones
│       └── services/        # Clientes Axios por dominio (auth, usuarios, créditos, publicaciones...)
├── server/                  # Backend Node + Express + Sequelize
│   └── src/
│       ├── config/          # Conexión Sequelize (sequelize.js, database.js)
│       ├── controllers/     # Lógica por dominio
│       ├── middleware/      # auth (JWT), rate limit del chatbot
│       ├── migrations/      # Historial de cambios de esquema
│       ├── models/          # Usuario, Transaccion, Publicacion, Calificacion
│       └── routes/
├── render.yaml               # Blueprint de despliegue (base de datos + backend + frontend)
├── docs/
└── PROGRESS.md               # Estado y decisiones técnicas por módulo
```

El patrón arquitectónico es MVC en el backend, con Sequelize como capa de modelo y Socket.io como base para notificaciones en tiempo real (patrón Observer).

## Despliegue

La aplicación corre en [Render](https://render.com) mediante un **Blueprint** (`render.yaml` en la raíz del repo), que define tres recursos en un solo despliegue:

1. **`tiempoapp-db`** — PostgreSQL administrado (plan free).
2. **`tiempoapp-backend`** — servicio web Node/Express, conectado a la base vía variables de entorno generadas automáticamente.
3. **`tiempoapp-frontend`** — sitio estático con el build de Vite, con reescritura de rutas para React Router (SPA).

Para desplegar una copia propia: en Render, **New → Blueprint**, apuntar al repositorio, completar las claves marcadas como secretas (`GROQ_API_KEY`, `CLOUDINARY_*`) y correr las migraciones una vez (`npx sequelize-cli db:migrate` contra la base, usando sus credenciales externas, ya que el plan free no incluye acceso por Shell).

## Requisitos previos (desarrollo local)

- Node.js 18+ y npm
- PostgreSQL 14+ en ejecución local
- Git

## Puesta en marcha

### Backend

```bash
cd server
npm install
cp .env.example .env
# Editar .env con credenciales reales de PostgreSQL y las API keys (Groq, Cloudinary)
npx sequelize-cli db:migrate
npm run dev
```

El backend queda en `http://localhost:4000`. Endpoint de salud: `GET /api/health`.

### Frontend

```bash
cd client
npm install
cp .env.example .env
# Verificar VITE_API_URL (por defecto http://localhost:4000)
npm run dev
```

El frontend queda disponible en la URL que indique Vite (por defecto `http://localhost:5173`).

### Tests del backend

```bash
cd server
npm run test:run       # ejecución única (CI)
npm run test           # modo watch
```

### Tests del frontend

```bash
cd client
npm run test:run       # ejecución única (CI)
npm run test           # modo watch
npm run test:ui        # UI interactiva de Vitest
```

## API (backend)

### Autenticación

- `POST /api/auth/registro` — Registra un nuevo usuario y devuelve JWT.
- `POST /api/auth/login` — Inicia sesión y devuelve JWT.

### Usuarios (requieren `Authorization: Bearer <token>`)

- `GET /api/usuarios` — Lista usuarios.
- `GET /api/usuarios/:id` — Detalle de un usuario.
- `PUT /api/usuarios/:id` — Actualiza un usuario (solo el propio).
- `POST /api/usuarios/:id/avatar` — Sube/reemplaza el avatar (multipart, campo `avatar`; solo el propio usuario; jpg/png/webp, máx. 5 MB).
- `DELETE /api/usuarios/:id/avatar` — Quita el avatar (solo el propio usuario).
- `DELETE /api/usuarios/:id` — Elimina un usuario (solo el propio).

### Créditos (requieren `Authorization: Bearer <token>`)

- `POST /api/creditos/transferir` — Transfiere horas a otro usuario (atómico).
- `GET /api/creditos/historial` — Historial de movimientos del usuario autenticado.
- `GET /api/creditos/saldo` — Saldo actual de horas del usuario autenticado.

### Calificaciones (requieren `Authorization: Bearer <token>`)

- `POST /api/calificaciones` — Crea una calificación (`transaccion_id`, puntaje 1-5, comentario opcional). Solo quien envió la transferencia puede calificar, y solo una vez por transacción.
- `GET /api/calificaciones/usuario/:id` — Calificaciones recibidas por un usuario, con promedio y total.
- `GET /api/calificaciones/usuario/:id/emitidas` — Calificaciones emitidas por un usuario.
- `PUT /api/calificaciones/:id` — Actualiza puntaje y/o comentario (solo el autor).
- `DELETE /api/calificaciones/:id` — Elimina una calificación (solo el autor).

### Publicaciones (requieren `Authorization: Bearer <token>`)

- `GET /api/publicaciones` — Lista publicaciones activas. Acepta query params: `habilidad`, `ciudad`, `texto` (búsqueda libre en título).
- `GET /api/publicaciones/:id` — Detalle de una publicación, incluye datos del autor.
- `POST /api/publicaciones` — Crea una publicación (título, descripción, horas estimadas, habilidades, ciudad, modalidad, latitud/longitud opcionales).
- `PUT /api/publicaciones/:id` — Actualiza una publicación (solo el autor).
- `POST /api/publicaciones/:id/imagen` — Sube/reemplaza la foto de la publicación (multipart, campo `imagen`; solo el autor; jpg/png/webp, máx. 5 MB).
- `DELETE /api/publicaciones/:id/imagen` — Quita la foto de la publicación (solo el autor).
- `DELETE /api/publicaciones/:id` — Elimina una publicación (solo el autor, borrado real).

### Chatbot (requiere `Authorization: Bearer <token>`)

- `POST /api/chatbot` — Body `{ mensaje, historial? }`. Responde `{ respuesta }`. Máx. 500 caracteres por mensaje, historial de 10 mensajes y 10 preguntas por minuto por usuario. Requiere `GROQ_API_KEY` y `GROQ_MODEL` en `server/.env`.

### Multimedia

- Avatares (`/api/usuarios/:id/avatar`) y fotos de publicaciones (`/api/publicaciones/:id/imagen`), subidos como `multipart/form-data` y almacenados en Cloudinary. Solo imágenes jpg/png/webp, máx. 5 MB (validado en cliente y servidor). Requiere `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY` y `CLOUDINARY_API_SECRET` en `server/.env`.

### Mapa interactivo

- Al crear/editar una publicación, el autor puede marcar su ubicación haciendo click en un mapa centrado en Cochabamba (`latitud`/`longitud`, opcionales, guardados en la publicación).
- En `/publicaciones` hay un toggle Lista/Mapa: la vista de mapa muestra un pin por cada publicación activa que tenga ubicación marcada, con popup de título, modalidad, horas y autor.
- Sin dependencias externas de pago: usa teselas de OpenStreetMap.

## Rutas del frontend

- `/` — Home pública, con buscador y simulador de trueque.
- `/registro` — Registro de usuario.
- `/login` — Inicio de sesión.
- `/perfil` — Perfil del usuario autenticado (ruta protegida).
- `/creditos` — Saldo, transferencias e historial de horas (ruta protegida).
- `/publicaciones` — Listado, filtros, creación y edición inline de publicaciones, con toggle Lista/Mapa y selector de ubicación en el formulario (ruta protegida).
- `/calificaciones` — Pestañas "Recibidas" (promedio + lista) y "Emitidas" (transacciones enviadas, con botón para calificar o editar/eliminar la calificación ya hecha) (ruta protegida).

## Estado del proyecto

- ☑ Inicialización del repositorio y estructura base.
- ☑ Backend del módulo de gestión de perfiles de usuario (auth + CRUD).
- ☑ Frontend del módulo de perfiles (formularios, páginas, rutas y tests).
- ☑ Módulo de créditos de tiempo (transferencias atómicas + historial).
- ☑ Módulo de publicaciones / servicios (CRUD con filtros y control de autoría).
- ☑ Chatbot asistente con IA (Groq).
- ☑ Módulo de calificaciones.
- ☑ Elementos multimedia (avatares y fotos de publicaciones vía Cloudinary).
- ☑ Mapa interactivo con Leaflet.
- ☑ Rediseño visual completo (Neo-Brutalist Dark Mode) de landing, auth y panel interno.
- ☑ Despliegue en producción (Render).

Para el detalle por módulo y decisiones técnicas, ver [PROGRESS.md](./PROGRESS.md).

## Alcance

- Implementación inicial solo para la ciudad de Cochabamba.
- Fuera de alcance: pagos monetarios entre usuarios y mediación legal de conflictos.

## Cronograma orientativo

- **Marzo-abril 2026:** Análisis de requerimientos y diseño de arquitectura (MVC + Observer).
- **Abril-junio 2026:** Desarrollo iterativo del sistema.
- **Julio 2026:** Validación con usuarios reales y cierre.

## Estrategia de ramas

- `main`: rama protegida por ruleset de GitHub, recibe merges vía Pull Request solo al cerrar cada etapa.
- `dev`: rama de integración.
- Ramas de tarea: `feat/...`, `fix/...`, `docs/...`, `chore/...` creadas desde `dev`.
- Flujo: rama de tarea → commits → push → PR hacia `dev` → merge. Al cerrar etapa: PR de `dev` hacia `main`.
- Commits en formato [Conventional Commits](https://www.conventionalcommits.org/), en español, en presente.

## Autor

Antonio Vicente García Corrales — UNIFRANZ, PGM-611.
