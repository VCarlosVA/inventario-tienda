# Rediseño visual – Etapa 1

## Preferencias aplicadas
- Estilo oscuro profesional como identidad visual principal.
- Se conserva la vista de día y la vista nocturna, con el selector existente en la barra superior.
- El tema elegido continúa guardándose en `localStorage` mediante `ThemeContext`.
- Color de acento naranja moderno.

## Archivos modificados
- `frontend/src/components/Layout.tsx`: identidad CV-INFORMATICA, navegación y accesibilidad del botón de cambio de tema.
- `frontend/src/pages/Dashboard.tsx`: nueva cabecera del panel, tarjetas y paneles identificados para el rediseño; se conservan las llamadas API y los datos existentes.
- `frontend/src/styles/global.css`: paleta naranja, superficies y contrastes para ambos temas, estructura lateral/superior y estilos responsive del dashboard.

## Funcionalidad preservada
No se modificaron rutas, servicios API, consultas, autenticación, lógica de inventario, ventas, carrito, historial ni persistencia de datos. El contexto de tema ya existente se reutiliza.

## Verificación pendiente
No se pudo ejecutar `npm run build` en este entorno porque la instalación de dependencias (`npm ci`) excedió el tiempo disponible y no quedaron instaladas las herramientas locales. Se debe verificar en el equipo de desarrollo:

```powershell
cd frontend
npm ci
npm run build
npm run dev
```

Después, comprobar el botón de tema, el dashboard, las gráficas y la vista responsive. No se afirma que la compilación haya sido verificada en este entorno.
