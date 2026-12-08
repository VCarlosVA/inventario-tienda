-- Ejecutar una sola vez en PostgreSQL antes de desplegar esta versión.
-- En desarrollo local, TypeORM synchronize=true crea estas columnas automáticamente.
ALTER TABLE productos
  ADD COLUMN IF NOT EXISTS "imagenUrl" text,
  ADD COLUMN IF NOT EXISTS "imagenPublicId" varchar(255);
