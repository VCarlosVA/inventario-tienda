# Actualización visual — TiendaManager

## Objetivo
Mejorar la presentación y la navegación con cambios pequeños, conservando la estructura, las funcionalidades y el estilo general del sistema.

## Identidad
- Nombre visible de la aplicación: **TiendaManager**.
- Negocio presentado: **Tiendita Vicky**.
- Se conservaron nombres técnicos internos (repositorio, carpetas, servicios, contenedores y variables) para evitar cambios innecesarios en el despliegue.

## Bienvenida pública
- La ruta `/` muestra una página de presentación para visitantes sin sesión.
- Incluye descripción del sistema, funcionalidades y accesos al login.
- Si una persona autenticada abre `/`, se redirige al panel.
- Las rutas de módulos continúan protegidas por autenticación y permisos.

## Inicio de sesión y registro
- Se quitó el enlace de registro de la pantalla de inicio de sesión.
- La ruta `/registro` redirige al login para evitar el acceso directo al formulario público desde la interfaz.
- Se agregó un enlace visible para volver desde las pantallas de autenticación a la página de bienvenida.
- La autenticación, recuperación de contraseña, CAPTCHA y permisos no fueron modificados.

## Interfaz
- Se conservaron los colores, componentes y distribución que ya tenía el sistema.
- Se mantuvieron los ajustes visuales existentes para la bienvenida, dashboard, navegación, formularios y adaptación móvil.
- No se modificaron las reglas de negocio de ventas, inventario, movimientos ni reportes.

## Archivos principales de esta actualización
- `frontend/src/App.tsx`
- `frontend/src/pages/Auth.tsx`
- `frontend/src/styles/global.css`

## Antes de desplegar
1. Descomprime el proyecto y conserva tus archivos `.env` locales.
2. Ejecuta `npm ci` y `npm run build` dentro de `frontend`.
3. Prueba la bienvenida, el botón de volver al inicio, el login y las rutas protegidas.
4. Si todo funciona, sube los cambios a GitHub y despliega el frontend.

No es necesario desplegar el backend por estos últimos cambios de navegación.
