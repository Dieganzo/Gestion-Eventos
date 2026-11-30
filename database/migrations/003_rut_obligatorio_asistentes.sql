-- Conserva los registros existentes. Si hay datos incompletos o duplicados,
-- deben corregirse antes de aplicar estas restricciones.
DO $$
BEGIN
    IF EXISTS (
        SELECT 1 FROM public.asistentes
        WHERE rut IS NULL OR btrim(rut) = ''
    ) THEN
        RAISE EXCEPTION 'Hay asistentes sin RUT. Completa sus documentos antes de aplicar la migracion 003.';
    END IF;

    IF EXISTS (
        SELECT 1 FROM public.asistentes
        GROUP BY evento_id, upper(regexp_replace(rut, '[.[:space:]-]', '', 'g'))
        HAVING COUNT(*) > 1
    ) THEN
        RAISE EXCEPTION 'Hay RUT repetidos en un mismo evento. Revisa esos registros antes de aplicar la migracion 003.';
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint
        WHERE conrelid = 'public.asistentes'::regclass
          AND conname = 'chk_asistentes_rut_no_vacio'
    ) THEN
        ALTER TABLE public.asistentes
            ADD CONSTRAINT chk_asistentes_rut_no_vacio CHECK (btrim(rut) <> '');
    END IF;
END $$;

ALTER TABLE public.asistentes
    ALTER COLUMN nombre DROP NOT NULL,
    ALTER COLUMN rut SET NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS idx_asistentes_evento_rut
    ON public.asistentes (
        evento_id,
        upper(regexp_replace(rut, '[.[:space:]-]', '', 'g'))
    );
