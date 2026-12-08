-- Ejecutar una sola vez si synchronize está desactivado.
CREATE TABLE IF NOT EXISTS ventas (
  id SERIAL PRIMARY KEY,
  numero VARCHAR(30) NOT NULL UNIQUE,
  "usuarioId" INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE RESTRICT,
  "metodoPago" VARCHAR(30) NOT NULL,
  total NUMERIC(12,2) NOT NULL CHECK (total >= 0),
  observacion VARCHAR(255),
  "creadoEn" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS "IDX_ventas_creadoEn" ON ventas ("creadoEn");
CREATE TABLE IF NOT EXISTS detalles_venta (
  id SERIAL PRIMARY KEY,
  "ventaId" INTEGER NOT NULL REFERENCES ventas(id) ON DELETE RESTRICT,
  "productoId" INTEGER NOT NULL REFERENCES productos(id) ON DELETE RESTRICT,
  "nombreProducto" VARCHAR(120) NOT NULL,
  "codigoProducto" VARCHAR(40) NOT NULL,
  cantidad INTEGER NOT NULL CHECK (cantidad > 0),
  "precioUnitario" NUMERIC(12,2) NOT NULL CHECK ("precioUnitario" >= 0),
  subtotal NUMERIC(12,2) NOT NULL CHECK (subtotal >= 0)
);
CREATE INDEX IF NOT EXISTS "IDX_detalles_venta_ventaId" ON detalles_venta ("ventaId");
