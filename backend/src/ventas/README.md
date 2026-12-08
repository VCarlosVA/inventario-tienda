# Módulo de ventas

El módulo registra ventas con varios productos en una única transacción PostgreSQL.

- `POST /ventas`: registra la venta, guarda el precio histórico de cada línea, descuenta stock y crea movimientos de salida con motivo `venta`.
- `GET /ventas?limite=10`: devuelve ventas recientes con sus detalles.
- `GET /ventas/:id`: devuelve el detalle de una venta.
- `GET /ventas/:id/comprobante`: descarga el comprobante interno en PDF.

Ejemplo de `POST /ventas`:

```json
{
  "items": [
    { "productoId": 1, "cantidad": 2 },
    { "productoId": 4, "cantidad": 1 }
  ],
  "metodoPago": "efectivo",
  "observacion": "Venta mostrador"
}
```

Métodos aceptados: `efectivo`, `qr`, `tarjeta`, `transferencia`.

La venta bloquea las filas de productos en orden de ID y valida el stock dentro de una transacción. Si algún producto no existe o no tiene unidades suficientes, no se guarda ninguna parte de la venta.

## Base de datos

En desarrollo, el `synchronize: true` existente detecta las nuevas entidades al iniciar NestJS. En una instalación con sincronización desactivada, ejecutar `backend/migrations/2026-12-08-create-sales.sql` una sola vez.

## Nota tributaria

El PDF generado es un comprobante interno de la tienda. No es una factura fiscal autorizada por el Servicio de Impuestos Nacionales de Bolivia.
