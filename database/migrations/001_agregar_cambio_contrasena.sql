-- control de contraseña temporal a bases de datos ya existentes.
-- Las cuentas viejas quedan con acceso normal porque parten con false.
ALTER TABLE usuarios
ADD COLUMN IF NOT EXISTS debe_cambiar_contrasena boolean NOT NULL DEFAULT false;
