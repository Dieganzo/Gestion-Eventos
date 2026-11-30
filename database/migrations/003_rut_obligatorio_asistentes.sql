-- Conserva el ID menor, combina la asistencia y conserva el primer nombre no
-- vacio de asistentes con el mismo RUT normalizado dentro de un evento.
DO $$
BEGIN
    IF EXISTS (
        SELECT 1 FROM public.asistentes
        WHERE rut IS NULL OR btrim(rut) = ''
    ) THEN
        RAISE EXCEPTION 'Hay asistentes sin RUT. Completa sus documentos antes de aplicar la migracion 003.';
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

WITH grupos_duplicados AS (
    SELECT
        evento_id,
        MIN(id) AS asistente_id,
        (array_agg(nombre ORDER BY (nombre IS NULL OR btrim(nombre) = ''), id))[1] AS nombre,
        BOOL_OR(COALESCE(asistio, false)) AS asistio,
        MAX(asistio_en) AS asistio_en,
        MIN(creado_en) AS creado_en,
        MAX(actualizado_en) AS actualizado_en
    FROM public.asistentes
    GROUP BY evento_id, upper(regexp_replace(rut, '[.[:space:]-]', '', 'g'))
    HAVING COUNT(*) > 1
)
UPDATE public.asistentes AS asistente
SET nombre = COALESCE(NULLIF(btrim(duplicado.nombre), ''), asistente.nombre),
    asistio = duplicado.asistio,
    asistio_en = duplicado.asistio_en,
    creado_en = duplicado.creado_en,
    actualizado_en = duplicado.actualizado_en
FROM grupos_duplicados AS duplicado
WHERE asistente.id = duplicado.asistente_id;

WITH asistentes_duplicados AS (
    SELECT
        id,
        ROW_NUMBER() OVER (
            PARTITION BY evento_id, upper(regexp_replace(rut, '[.[:space:]-]', '', 'g'))
            ORDER BY id
        ) AS posicion
    FROM public.asistentes
)
DELETE FROM public.asistentes AS asistente
USING asistentes_duplicados AS duplicado
WHERE asistente.id = duplicado.id
  AND duplicado.posicion > 1;

ALTER TABLE public.asistentes
    ALTER COLUMN nombre DROP NOT NULL,
    ALTER COLUMN rut SET NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS idx_asistentes_evento_rut
    ON public.asistentes (
        evento_id,
        upper(regexp_replace(rut, '[.[:space:]-]', '', 'g'))
    );
