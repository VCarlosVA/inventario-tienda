# CV-INFORMATICA — Rediseño visual completo

## Alcance
Se completó la segunda etapa del rediseño visual sobre la base de la primera entrega.

- Se unificó la paleta del tema claro: fondos gris muy claro, superficies blancas, texto grafito, bordes neutros y naranja como único color de acento.
- La barra lateral ahora también utiliza una superficie clara en el tema de día, evitando la mezcla de navegación oscura con contenido claro que se observaba en la captura.
- El tema oscuro conserva navegación grafito, superficies oscuras y acento naranja cálido.
- Se aplicaron estilos compartidos a catálogos (productos, categorías y proveedores), movimientos, ventas, reportes, usuarios/administración, bitácora, formularios, filtros, tablas, paginación, modales, estados vacíos y autenticación.
- Se mantuvieron el selector de tema, las rutas, componentes funcionales, llamadas API, formularios, validaciones y lógica de negocio existentes.

## Archivos principales
- `frontend/src/styles/global.css`: sistema de diseño compartido y ajustes para ambos temas.
- `frontend/src/components/Layout.tsx`: estructura y navegación ya adaptadas en la etapa anterior.
- `frontend/src/pages/Dashboard.tsx`: panel principal ya adaptado en la etapa anterior.

## Verificación
Se intentó instalar las dependencias del frontend mediante `npm ci --ignore-scripts --no-audit --no-fund`, pero la instalación excedió el tiempo disponible. Por ese motivo no fue posible ejecutar `npm run build`, lint ni pruebas automatizadas en esta sesión. Tampoco se realizó una validación visual en navegador. La entrega no afirma que esas comprobaciones hayan pasado.
