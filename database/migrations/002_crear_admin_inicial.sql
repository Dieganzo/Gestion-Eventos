-- Cuenta inicial para instalaciones que todavia no tienen un administrador.
-- La contrasena se almacena como hash bcrypt y debe cambiarse al iniciar sesion.
-- Si ya existe un administrador, sus datos y credenciales se conservan.
INSERT INTO public.usuarios (
    nombre,
    correo,
    contrasena_hash,
    rol,
    debe_cambiar_contrasena
)
SELECT
    'Administrador inicial',
    'admin@corre.cl',
    '$2b$12$p2kb3W6/ekDtBpIoOMLg3OsSALmmaLlyYqy19NZphi2nKHX5LkCdC',
    'admin',
    true
WHERE NOT EXISTS (
    SELECT 1 FROM public.usuarios WHERE rol = 'admin'
);
