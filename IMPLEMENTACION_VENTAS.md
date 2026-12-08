# Implementación del módulo de ventas y comprobantes

## Qué se incorporó

- Nueva sección **Ventas** en el menú lateral y ruta `/ventas`.
- Catálogo de productos con búsqueda por nombre/código, imágenes de Cloudinary, precio y stock.
- Carrito con varios productos, control de cantidades, eliminación de líneas y cálculo automático de subtotales y total.
- Selección de método de pago: efectivo, QR, tarjeta o transferencia.
- Registro de venta en una transacción PostgreSQL.
- Validación de stock con bloqueo de filas para evitar vender las mismas unidades simultáneamente.
- Descuento automático del inventario.
- Registro de movimientos de salida con motivo `venta`; las estadísticas existentes de ventas se alimentan de esos movimientos.
- Historial de ventas recientes.
- Comprobante interno PDF descargable y opción para abrirlo e imprimirlo.

## Archivos principales

### Backend

- `backend/src/ventas/venta.entity.ts`
- `backend/src/ventas/detalle-venta.entity.ts`
- `backend/src/ventas/dto/crear-venta.dto.ts`
- `backend/src/ventas/ventas.service.ts`
- `backend/src/ventas/ventas.controller.ts`
- `backend/src/ventas/ventas.module.ts`
- `backend/src/app.module.ts` (registro del módulo)
- `backend/migrations/2026-12-08-create-sales.sql`

### Frontend

- `frontend/src/pages/Ventas.tsx`
- `frontend/src/App.tsx` (ruta)
- `frontend/src/components/Layout.tsx` (enlace del menú)
- `frontend/src/styles/global.css` (estilos del punto de venta)

## Cómo probarlo

1. Descomprimir el proyecto y abrirlo en el editor.
2. Configurar el `.env` del backend con la conexión PostgreSQL ya utilizada por el proyecto.
3. En desarrollo, el proyecto actual tiene `synchronize: true`; al iniciar NestJS TypeORM creará las tablas nuevas. En una instalación con `synchronize: false`, ejecutar manualmente `backend/migrations/2026-12-08-create-sales.sql`.
4. Iniciar backend con `cd backend && npm install && npm run start:dev`.
5. Iniciar frontend con `cd frontend && npm install && npm run dev`.
6. Iniciar sesión, entrar a **Ventas**, agregar productos y confirmar una venta.
7. Comprobar que el stock bajó y que se generó un movimiento de salida cuyo motivo es `venta`.
8. En **Ventas recientes**, descargar el comprobante o abrirlo para imprimir.

## Endpoints

- `POST /ventas`
- `GET /ventas?limite=10`
- `GET /ventas/:id`
- `GET /ventas/:id/comprobante`

## Alcance tributario

El PDF es un comprobante interno de la tienda y no una factura fiscal autorizada por el SIN. La integración de facturación fiscal electrónica es un alcance distinto y requeriría la integración tributaria correspondiente.

## Validación realizada en este paquete

Se verificó la sintaxis/transpilación de los archivos TypeScript modificados. No se pudo ejecutar una compilación completa porque las dependencias de npm no estaban disponibles en la caché de este entorno. Después de instalar dependencias en el equipo de desarrollo, ejecutar `npm run build` en backend y frontend y corregir cualquier diferencia de versión local antes de continuar.

## Segunda etapa: consulta de ventas y comprobante mejorado

- El historial muestra una acción para consultar el detalle completo de cada venta.
- La consulta muestra fecha, usuario responsable, método de pago, productos, códigos, cantidades, precios unitarios, subtotales, observación y total.
- El listado y el detalle de ventas devuelven únicamente los campos necesarios para estas pantallas, sin exponer el correo ni otros datos internos del usuario.
- El PDF identifica a **CV-INFORMATICA**, incluye la observación cuando existe y repite el encabezado de la tabla si el detalle ocupa más de una página.
- La descarga retrasa la liberación de la URL temporal para evitar interrumpir la descarga en algunos navegadores.

### Archivos modificados en esta etapa

- `backend/src/ventas/ventas.service.ts`
- `frontend/src/pages/Ventas.tsx`
- `frontend/src/styles/global.css`

### Verificación pendiente en el equipo local

La instalación de dependencias de npm no terminó dentro del entorno de preparación, por lo que esta versión todavía requiere ejecutar las compilaciones y pruebas en el equipo donde funciona el proyecto:

```bash
cd backend
npm install
npm run build
```

En otra terminal:

```bash
cd frontend
npm install
npm run build
```

Después, probar abrir el detalle de una venta, descargar su PDF, imprimirlo y comprobar una venta con suficientes productos para que el comprobante abarque más de una página.
