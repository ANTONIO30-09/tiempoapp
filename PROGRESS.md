# PROGRESS — TIEMPOAPP

Estado actual del proyecto, decisiones técnicas y próximos pasos.
Este archivo se actualiza al inicio y al fin de cada sesión de trabajo.

**Última actualización:** 2026-12-05
**Rama de integración:** `dev`
**Último commit en `dev`:** `6d2f819` (Merge PR #15: módulo de multimedia)
**Último commit en `main`:** `64f806f` (Merge PR #13: dev → main, cierre etapa chatbot — calificaciones y multimedia todavía no pasaron a `main`)
**Rama de trabajo activa:** `feat/mapa` (PR pendiente)

---

## Estado por módulo

### 1. Gestión de perfiles de usuario — COMPLETADO Y VERIFICADO (en `main`)

**Backend (PR #2):**
- [x] Modelo `Usuario` con Sequelize (UUID, email único, habilidades, créditos de tiempo, avatar).
- [x] Migración `20260905054746-create-usuario.js` aplicada en BD local.
- [x] Registro y login con bcryptjs + JWT.
- [x] CRUD de usuarios protegido con middleware JWT.
- [x] Fix de autorización IDOR (PR #7): 403 si `req.usuario.id !== req.params.id`.

**Frontend (PR #4):**
- [x] Tailwind v4, react-router-dom, axios, Vitest/RTL.
- [x] `AuthContext` con persistencia en `localStorage`.
- [x] Formularios de registro, login y edición de perfil.
- [x] Páginas Home, Registro, Login y Perfil.
- [x] Rutas protegidas, navbar con logout.

**Tests:** 15 frontend + 7 backend, todos pasando.

### 2. Créditos de tiempo — COMPLETADO Y VERIFICADO (en `dev`)

**Diseño confirmado:**
- Transferencia instantánea, sin estado intermedio.
- Atomicidad garantizada con `sequelize.transaction()` + `LOCK.UPDATE` (SELECT FOR UPDATE) bloqueando en orden consistente de UUID para evitar deadlocks.
- Saldo no negativo, sin auto-transferencia, horas > 0, historial inmutable.

**Backend:**
- [x] Modelo `Transaccion` con FK a `usuarios` y `ON DELETE CASCADE`.
- [x] Migración `20260912120000-create-transaccion.js` aplicada en BD local.
- [x] Controlador `creditosController` con `transferir`, `historial` y `saldo`.
- [x] Rutas `POST /api/creditos/transferir`, `GET /api/creditos/historial`, `GET /api/creditos/saldo`.
- [x] 13 tests Jest del controlador (incluye rollback y lock).

**Frontend:**
- [x] Servicio `creditosService`.
- [x] `CardSaldo` con saldo grande + botón CTA.
- [x] `FormularioTransferencia` con selector de usuario por búsqueda.
- [x] `HistorialTransacciones` con íconos envío (rojo) / recepción (verde).
- [x] Página `/creditos` protegida con `ProtectedRoute`.
- [x] Enlace "Créditos" en navbar.
- [x] 10 tests (CardSaldo + FormularioTransferencia).

**Verificación end-to-end (2026-09-12):**
- [x] Transferencia exitosa Ana → Nino (2.5 h).
- [x] Saldo insuficiente → 400 con mensaje correcto.
- [x] Auto-transferencia → 400 con mensaje correcto.
- [x] Historial muestra movimientos con emisor y receptor.
- [x] Saldos en BD consistentes tras múltiples transferencias.
- [x] Flujo completo probado en navegador con dos usuarios.

**Bugs detectados y corregidos durante verificación:**
- Símbolo `$` literal en `CardSaldo` (por usar `${...}` fuera de template literal). Corregido en commit `2d92ccd`.
- Input de horas con `step="0.25"` y `min="0.01"` rechazaba valores enteros. Cambiado a `min="0"`.

### 3. Publicaciones / servicios — COMPLETADO Y VERIFICADO (en `feat/publicaciones-servicios`, PR pendiente)

**Diseño confirmado:**
- Campo `habilidades` como array (consistente con `Usuario`).
- `ciudad` como campo propio de la publicación, NO heredado del autor (deja puerta abierta a multi-ciudad).
- `modalidad`: string con 3 valores válidos (`presencial`, `remota`, `ambas`).
- `activa`: booleano simple, sin estados intermedios.
- Edición/borrado: solo el autor, borrado real (no soft delete).
- Filtros: `habilidad` + `ciudad` + texto libre en `titulo`.
- SIN acoplar con créditos: la transferencia sigue siendo manual desde `/creditos`.

**Backend:**
- [x] Migración `20260929120000-create-publicacion.js` aplicada en BD local.
- [x] Modelo `Publicacion` con `belongsTo(Usuario, { as: 'autor' })` declarado en `models/index.js`.
- [x] Controlador `publicacionController` con `crear`, `listar`, `obtenerPorId`, `actualizar`, `eliminar`.
- [x] Control de autoría inline (patrón del fix IDOR de `usuarioController`).
- [x] Rutas `/api/publicaciones` (todas protegidas con `auth`).
- [x] 29 tests Jest del controlador (crear/listar/obtenerPorId/actualizar/eliminar + 403 + 404 + 400).

**Frontend:**
- [x] Servicio `publicacionesService` (`listar`, `obtener`, `crear`, `actualizar`, `eliminar`).
- [x] `TarjetaPublicacion` con badge de modalidad, chips de habilidades y botones Editar/Eliminar visibles solo si el usuario es el autor.
- [x] `FormularioPublicacion` en modo dual crear/editar, con validación local y parseo de habilidades separadas por coma.
- [x] Página `/publicaciones` protegida, con formulario inline (mismo patrón que `Creditos.jsx`), filtros y confirmación de borrado vía `window.confirm`.
- [x] Enlace "Publicaciones" en navbar (solo autenticado).
- [x] 45 tests frontend (11 service + 12 tarjeta + 10 formulario + 12 página).

**Verificación end-to-end (2026-09-29, humo manual):**
- [x] Registro de usuario nuevo (`test.publicador@ejemplo.com`).
- [x] Login y navegación a `/publicaciones` (listado vacío sin error).
- [x] Crear publicación (título, horas, ciudad, habilidades, modalidad) → aparece la tarjeta con autor, chips y botones.
- [x] `/créditos` carga saldo del usuario nuevo.
- [x] Navbar muestra link "Publicaciones" solo autenticado.
- [x] `GET /api/publicaciones` y `GET /api/creditos/saldo` responden 200 con token fresco.

**Incidente durante el humo (no es bug, documentado para la próxima):**
- El token de `ana.test@ejemplo.com` estaba expirado en `localStorage`. El interceptor axios de `api.js` borra `token` y `usuario` ante un 401, pero `AuthContext` mantiene el estado React en memoria. Resultado: navbar sigue mostrando sesión activa pero todos los endpoints devuelven 401. Se resolvió haciendo logout manual y login con usuario fresco. Anotado como deuda técnica más abajo.

### 4. Calificaciones — COMPLETADO Y VERIFICADO (en `feat/calificaciones`, PR pendiente)

**Diseño confirmado:**
- Una calificación por transacción (`transaccion_id` único), no por par de usuarios.
- Solo quien **envió** la transferencia (`emisor_id` de la transacción) puede calificar; el receptor no puede autocalificarse ni calificar la transacción que recibió.
- `puntaje`: entero 1-5. `comentario`: opcional, máx. 500 caracteres.
- Edición/borrado: solo el autor de la calificación.
- Promedio y total se calculan en el backend (`AVG`/`COUNT` vía SQL), no en el cliente.

**Backend:**
- [x] Migración `20261202130000-create-calificacion.js` aplicada en BD local (FKs a `transacciones` y `usuarios`, índice único en `transaccion_id`).
- [x] Modelo `Calificacion` con asociaciones en `models/index.js` (`autor`, `receptor`, `transaccion`).
- [x] Controlador `calificacionController` con `crear`, `listarPorUsuario` (recibidas + promedio/total), `listarEmitidasPorUsuario`, `actualizar`, `eliminar`.
- [x] Control de autoría inline (mismo patrón que `usuarioController`/`publicacionController`).
- [x] Rutas `/api/calificaciones` (todas protegidas con `auth`).
- [x] 36 tests Jest del controlador (crear/listar recibidas/listar emitidas/actualizar/eliminar + 401/403/404/409/500).

**Frontend:**
- [x] Servicio `calificacionesService` (`crear`, `listarRecibidas`, `listarEmitidas`, `actualizar`, `eliminar`).
- [x] `EstrellasPuntaje` (selector editable y vista de solo lectura, 1-5 estrellas).
- [x] `FormularioCalificacion` en modo dual crear/editar, con validación local y contador de caracteres.
- [x] `TarjetaCalificacion` con puntaje, comentario, persona (autor o receptor) y botones Editar/Eliminar solo si corresponde.
- [x] Página `/calificaciones` protegida, con pestañas "Recibidas" (promedio + lista, solo lectura) y "Emitidas" (cruza el historial de `/creditos` con las calificaciones ya emitidas: muestra botón "Calificar" en transacciones pendientes, o la calificación editable si ya existe).
- [x] Enlace "Calificaciones" en navbar (solo autenticado).
- [x] 38 tests frontend (8 service + 3 estrellas + 5 tarjeta + 11 formulario + 11 página).

**Nota de diseño:** la pestaña "Emitidas" necesitaba saber, para cada transacción enviada, si ya tenía calificación (para decidir entre mostrar "Calificar" o la tarjeta editable). Esto no lo cubría `listarPorUsuario` (que filtra por `receptor_id`), así que se agregó `listarEmitidasPorUsuario` (filtra por `autor_id`) en vez de acoplar `creditosController.historial` con el modelo `Calificacion`.

### 5. Multimedia — COMPLETADO Y VERIFICADO (en `feat/multimedia`, PR pendiente)

**Diseño confirmado:**
- Almacenamiento: **Cloudinary** (capa gratuita, sin tarjeta). Se descartó Firebase Storage porque desde oct-2024 Google exige plan Blaze (facturación) incluso dentro de la capa gratuita. Se descartó disco local porque el plan es desplegar en Render, cuyo filesystem es efímero (se pierde en cada redeploy/reinicio salvo "Persistent Disk" de pago).
- Alcance: avatares de usuario (`avatar_url` ya existía en el modelo, faltaba el endpoint de subida) y fotos de publicaciones (`imagen_url`, campo nuevo).
- Validación: solo jpg/png/webp, máx. 5 MB, en cliente (`validarImagen.js`) y servidor (`multer` fileFilter + límite).
- Al reemplazar o quitar una imagen, se borra la anterior en Cloudinary (se guarda `public_id` junto a la URL para poder hacerlo).

**Backend:**
- [x] Migración `20261205140000-add-multimedia-fields.js` (agrega `avatar_public_id` a `usuarios`, `imagen_url` e `imagen_public_id` a `publicaciones`), aplicada en BD local.
- [x] `config/cloudinary.js` (configuración del SDK) y `services/multimediaService.js` (`subirImagen`, `eliminarImagen`, con tests mockeando el SDK).
- [x] `middleware/upload.js`: `multer` en memoria, filtro de tipo y límite de 5 MB; errores capturados por un middleware de error en `app.js` que responde 400 en JSON (no el HTML por defecto de Express).
- [x] `usuarioController.subirAvatar` / `eliminarAvatar` + rutas `POST/DELETE /api/usuarios/:id/avatar` (control de autoría: solo el propio usuario).
- [x] `publicacionController.subirImagen` / `eliminarImagen` + rutas `POST/DELETE /api/publicaciones/:id/imagen` (control de autoría: solo el autor).
- [x] 23 tests Jest nuevos (multimediaService + ambos controladores) — 132/132 en toda la suite backend.

**Frontend:**
- [x] `services/multimediaService.js` (sube `FormData` con `Content-Type` sin forzar, para que el navegador fije el boundary del multipart).
- [x] `utils/validarImagen.js` compartido entre avatar y publicaciones.
- [x] `components/SubidaAvatar.jsx`: círculo con avatar o iniciales, botones Subir/Cambiar/Quitar, integrado en `Perfil.jsx`.
- [x] `TarjetaPublicacion.jsx`: muestra la foto si existe (visible a cualquiera) y botones Subir/Cambiar/Quitar foto solo para el autor.
- [x] 137/137 tests Vitest en toda la suite frontend (incluye 4 archivos nuevos: `multimediaService`, `validarImagen`, `SubidaAvatar`, más casos agregados a `TarjetaPublicacion`).

**Nota técnica:** `userEvent.upload` de `@testing-library/user-event` v14 filtra archivos cuyo tipo MIME no calza con el `accept` del `<input>`, así que los tests de "tipo de archivo inválido" usan `fireEvent.change` en su lugar (no filtra por `accept`).

### 6. Mapa interactivo (Leaflet) — COMPLETADO Y VERIFICADO (en `feat/mapa`, PR pendiente)

**Diseño confirmado:**
- Alcance: ambos — selector de ubicación al crear/editar una publicación, y vista de mapa general en `/publicaciones` (toggle Lista/Mapa).
- `react-leaflet` v5 (soporta React 19) + `leaflet` v1.9, teselas de OpenStreetMap (gratis, sin API key).
- `latitud`/`longitud` son opcionales en `Publicacion`: una publicación sin ubicación simplemente no aparece como pin en el mapa, pero sigue apareciendo en la lista.
- Centro por defecto del mapa: Cochabamba (`-17.3895, -66.1568`), consistente con el alcance del proyecto.

**Backend:**
- [x] Migración `20261205150000-add-ubicacion-publicacion.js` (agrega `latitud`, `longitud` a `publicaciones`), aplicada en BD local.
- [x] Validación de coordenadas en `publicacionController.crear` y `.actualizar` (deben ser números finitos, lat en [-90,90], lng en [-180,180]; ambas o ninguna).
- [x] 8 tests Jest nuevos (crear y actualizar con coordenadas válidas/inválidas/ausentes) — 140/140 en toda la suite backend.

**Frontend:**
- [x] `components/mapa/configurarIconosLeaflet.js`: fix del bug conocido de Leaflet+bundlers (los iconos de marcador por defecto no cargan si no se reconfigura la URL).
- [x] `components/mapa/SelectorUbicacionMapa.jsx`: mapa centrado en Cochabamba, click para marcar, botón "Quitar ubicación"; integrado en `FormularioPublicacion.jsx`.
- [x] `components/mapa/MapaPublicaciones.jsx`: un marcador por publicación con ubicación, popup con título/modalidad/horas/autor; integrado en `Publicaciones.jsx` con un toggle Lista/Mapa.
- [x] 146/146 tests Vitest en toda la suite frontend (incluye 2 archivos nuevos de los componentes de mapa, más casos agregados a `FormularioPublicacion` y `Publicaciones`).

**Nota técnica:** no se probó la interacción real de "click en el mapa fija lat/lng" porque Leaflet calcula la posición a partir del tamaño en píxeles real del contenedor, que es 0 en jsdom — se testeó en su lugar que el mapa renderiza, que las coordenadas ya existentes se muestran, y que "Quitar ubicación" limpia el estado. Pendiente de verificación manual en navegador.

---

### Chatbot asistente (Groq) — COMPLETADO Y VERIFICADO (en `feat/chatbot`)

- [x] `POST /api/chatbot` protegido con `auth` + rate limit (10/min por usuario).
- [x] `chatbotService` con base de conocimiento de la plataforma, historial saneado y timeout de 20 s.
- [x] Key solo en `server/.env` (nunca en el cliente). Modelo configurable por `GROQ_MODEL`.
- [x] Widget flotante `ChatbotWidget` (solo con sesión) y servicio del cliente.
- [x] Tests: Jest (service, controller, rate limit) y Vitest (widget).
- [x] Pruebas por curl: validación 401/400/400, rate limit 10x200 + 2x429, sin fugas de key/prompt, fuera de tema redirigido.
- Incidente: `llama-3.1-8b-instant` fue retirado de Groq (404 `model_not_found`). Se cambió a `openai/gpt-oss-20b`.
- Alternativa documentada: Ollama + gemma3 (API compatible en `localhost:11434/v1`) cambiando URL y modelo.

---

## Notas del entorno local (importante para futuras sesiones)

- **PostgreSQL del sistema:** puerto **5433** (no 5432). Cluster `16/main`.
- **Puerto 5432:** ocupado por un contenedor Docker (`mvc_proyecto_db`, postgres 15) de **otro proyecto**. No tocar.
- **Usuario BD del proyecto:** `tiempoapp_user`. **Base:** `tiempoapp`. **Password dev:** `abc123xyz`.
- **Backend:** puerto 4000. **Frontend:** puerto 5173 (Vite).
- El `server/.env` real debe tener `DB_PORT=5433`. El `server/.env.example` mantiene 5432 (default genérico).

---

## Decisiones técnicas tomadas

- **Arquitectura backend:** MVC + patrón Observer (base de Socket.io).
- **Arquitectura frontend:** React + Context API + services desacoplados + react-router-dom.
- **ORM:** Sequelize sobre PostgreSQL.
- **Autenticación:** JWT con `Authorization: Bearer <token>` inyectado por interceptor axios.
- **Transferencias atómicas:** `sequelize.transaction()` + `lock: t.LOCK.UPDATE` con orden consistente de UUID.
- **Estado del frontend:** Context API (`AuthProvider`) con persistencia en `localStorage`.
- **Estilos:** Tailwind CSS v4 (config CSS-first, sin `tailwind.config.js`).
- **Testing frontend:** Vitest + React Testing Library + jsdom. Comando: `npm run test:run`.
- **Testing backend:** Jest con `jest.config.js`. Comando: `npm run test:run`.
- **Lockfiles versionados:** `client/package-lock.json` y `server/package-lock.json`.
- **Control de secretos:** `.env` ignorado siempre; `.env.example` documenta variables.
- **Estrategia de ramas:** `main` protegida por ruleset de GitHub, `dev` de integración, ramas por tarea (`feat/`, `fix/`, `docs/`, `chore/`).
- **Publicaciones:** todas las rutas exigen `auth` (incluso los GET). El frontend trata `/publicaciones` como ruta protegida.

---

## Deuda técnica registrada

- **Refactor a middleware:** los checks de autoría están inline en `usuarioController`, `creditosController` y `publicacionController`. Con tres repeticiones ya justifica extraer un middleware reutilizable `esMismoUsuario`.
- **Roles/administradores:** sin sistema de roles. Si se necesita admin que modifique otros, agregar campo `rol` al modelo `Usuario`.
- **Validación de email:** delegada a `isEmail` de Sequelize. Podría endurecerse.
- ~~**Carga de avatares**~~ RESUELTO (2026-12-05): endpoint `POST /api/usuarios/:id/avatar` vía Cloudinary (ver sección "Multimedia" arriba).
- **Datos de prueba en BD local:** quedaron usuarios y transacciones sintéticas. Limpiar antes del cierre de etapa si se desea empezar de cero.
- ~~**Bug UX — 401 sin logout automático**~~ CORREGIDO (2026-12-05): el interceptor de `api.js` ahora dispara `window.dispatchEvent(new Event(EVENTO_NO_AUTORIZADO))` al recibir un 401, además de limpiar `localStorage`. `AuthContext` escucha ese evento (`useEffect` + `window.addEventListener`) y llama a `logout()`, lo que pone `autenticado=false` y `ProtectedRoute` redirige a `/login`. Tests en `api.test.js` y `AuthContext.test.jsx`.
- **Bug UX — mensaje de error en verde en `Creditos.jsx`:** hay un solo `useState('mensaje')` reutilizado para éxito y error, siempre con estilo `text-green-700 bg-green-50`. El error de carga aparece en verde. Fix propuesto: separar `mensaje` y `error` con estilos distintos. Prioridad: baja.
- **Warning `act(...)` en `FormularioTransferencia.test.jsx`:** actualización de estado de React no envuelta en `act()` durante los tests. No rompe nada pero ensucia la salida de Vitest. Fix propuesto: envolver los `render`/interacciones problemáticas. Prioridad: baja.
- **Mojibake en PROGRESS.md y README.md:** corregido en commit de documentación del cierre del módulo de publicaciones (2026-09-29).

---

## Próximos pasos inmediatos

1. Verificación end-to-end manual del módulo de mapa (marcar ubicación al crear/editar una publicación, ver el pin en la vista de mapa, abrir el popup) con un usuario real en el navegador.
2. Abrir PR de `feat/mapa` hacia `dev`.
3. Al mergear, abrir el PR de `dev` hacia `main` para cerrar de una vez calificaciones + multimedia + mapa (los tres módulos siguen sin pasar a `main`).
4. Con esto se completa el alcance original del README (perfiles, créditos, publicaciones, chatbot, calificaciones, multimedia, mapa). Próxima sesión: definir si hay alcance adicional o si el proyecto pasa a fase de pulido/entrega.

---

## Pendientes de definición

- Política de expiración de tokens (refresh tokens o re-login).
- Cronograma fino del módulo restante (mapa interactivo con Leaflet).
