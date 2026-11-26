# Frontend — Sistema de Control de Inventario

Frontend React + TypeScript para el backend NestJS del proyecto CV Informática.

## Requisitos
- Node.js 24.x (tu versión 24.11.1 es compatible).
- Backend NestJS ejecutándose en `http://localhost:3000`.
- PostgreSQL disponible mediante Docker.

## Instalación en Windows / PowerShell
Desde la carpeta `inventario-tienda`:

```powershell
cd frontend
Copy-Item .env.example .env
npm install
npm run dev
```

Abrir `http://localhost:5173`.

Para compilar:

```powershell
npm run build
```

## Variables
En `frontend/.env`:

```env
VITE_API_URL=http://localhost:3000
```
No subir `.env` a Git. El archivo `.env.example` sí se versiona.

## Funciones incluidas
- Login con CAPTCHA, registro, recuperación y restablecimiento de contraseña.
- Sesión JWT, consulta de perfil y cierre de sesión.
- Roles administrador/vendedor y protección de `/usuarios` y `/bitacora`.
- CRUD de productos, categorías y proveedores; eliminación/restauración lógica reservada al administrador.
- Registro e historial de movimientos con motivos dependientes del tipo y observación obligatoria para ajuste/merma.
- Dashboard con cuatro gráficos Recharts y tarjetas de estadísticas.
- Descarga de reportes PDF de inventario y movimientos.
- Administración de usuarios y bitácora.
- Tema claro/oscuro persistente y diseño adaptable a móvil.

## Ajuste requerido en NestJS: CORS
El `backend/src/main.ts` actual no habilita CORS. Agrega esta línea inmediatamente después de `NestFactory.create(AppModule)`:

```ts
app.enableCors({ origin: process.env.FRONTEND_URL ?? 'http://localhost:5173', credentials: true });
```

Si el backend usa `.env`, agrega `FRONTEND_URL=http://localhost:5173`. Reinicia NestJS.

## Contratos usados
Las rutas se han tomado de los controladores del backend incluido en el ZIP:
- `/auth/captcha`, `/auth/login`, `/auth/register`, `/auth/perfil`, `/auth/logout`, `/auth/olvide-password`, `/auth/restablecer-password`.
- `/productos`, `/categorias`, `/proveedores`, `/movimientos`.
- `/estadisticas/resumen`, `/estadisticas/mas-vendidos`, `/estadisticas/stock`, `/estadisticas/movimientos-por-dia`, `/estadisticas/ventas-por-categoria`.
- `/reportes/inventario`, `/reportes/movimientos`.
- `/usuarios`, `/bitacora`.

## Notas de integración para revisar
1. El frontend interpreta el perfil `/auth/perfil` como el objeto de usuario autenticado (`id`, `nombre`, `correo`, `rol`), de acuerdo con `AuthController`.
2. Los movimientos se registran y consultan; no se ofrecen acciones de edición o eliminación porque el controlador no tiene esas rutas.
3. El CRUD de productos convierte IDs y valores numéricos antes de enviar DTOs.
4. El reporte de movimientos exige fechas `AAAA-MM-DD`; el formulario limita el rango a 366 días.
5. El dashboard usa los nombres exactos de los campos que devuelve `EstadisticasService`.
6. Las pantallas de tablas manejan listados paginados y listas simples. En caso de que el backend cambie la forma de una relación incluida, se debe ajustar el mapeo visual sin modificar los endpoints.

## Pruebas manuales mínimas
- Login válido y CAPTCHA incorrecto; comprobar mensajes de error y bloqueo 423.
- Entrar como vendedor: no debe ver Usuarios ni Bitácora; probar también escribiendo `/usuarios` y `/bitacora`.
- Entrar como administrador: comprobar gestión de usuarios, desbloqueo y restauración/eliminación lógica.
- Crear categoría/proveedor/producto y comprobar que aparecen en tablas y selects.
- Registrar entrada y salida; comprobar stock actualizado. Probar salida superior al stock disponible.
- Probar motivo `ajuste` y `merma` sin observación: el frontend debe exigirla.
- Descargar ambos PDF, probar fechas invertidas y rango mayor a 366 días.
- Cambiar tema claro/oscuro y recargar; el tema debe persistir.
- DevTools a 375 px y 768 px: menú hamburguesa, tablas con scroll propio y sin desbordamiento horizontal de toda la página.
- Ejecutar `npm run build`.
