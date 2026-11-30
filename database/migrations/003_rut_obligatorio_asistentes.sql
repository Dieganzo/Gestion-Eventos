-- Conserva el registro mas reciente de cada RUT y combina su estado de asistencia.
DO $$
BEGIN
    IF EXISTS (
        SELECT 1 FROM public.asistentes
        WHERE rut IS NULL OR btrim(rut) = ''
    ) THEN
        RAISE EXCEPTION 'Hay asistentes sin RUT. Completa sus documentos antes de aplicar la migracion 003.';
    END IF;

    WITH ranked AS (
        SELECT
            id,
            evento_id,
            upper(regexp_replace(rut, '[.[:space:]-]', '', 'g')) AS rut_normalizado,
            row_number() OVER (
                PARTITION BY
                    evento_id,
                    upper(regexp_replace(rut, '[.[:space:]-]', '', 'g'))
                ORDER BY
                    actualizado_en DESC NULLS LAST,
                    creado_en DESC NULLS LAST,
                    id DESC
            ) AS posicion
        FROM public.asistentes
    ),
    merged AS (
        SELECT
            upper(regexp_replace(rut, '[.[:space:]-]', '', 'g')) AS rut_normalizado,
            evento_id,
            bool_or(COALESCE(asistio, false)) AS asistio,
            max(asistio_en) AS asistio_en
        FROM public.asistentes
        GROUP BY evento_id, upper(regexp_replace(rut, '[.[:space:]-]', '', 'g'))
    )
    UPDATE public.asistentes AS asistentes
    SET
        asistio = merged.asistio,
        asistio_en = merged.asistio_en
    FROM ranked
    JOIN merged
      ON merged.evento_id = ranked.evento_id
     AND merged.rut_normalizado = ranked.rut_normalizado
    WHERE asistentes.id = ranked.id
      AND ranked.posicion = 1;

    WITH duplicados AS (
        SELECT
            id,
            row_number() OVER (
                PARTITION BY
                    evento_id,
                    upper(regexp_replace(rut, '[.[:space:]-]', '', 'g'))
                ORDER BY
                    actualizado_en DESC NULLS LAST,
                    creado_en DESC NULLS LAST,
                    id DESC
            ) AS posicion
        FROM public.asistentes
    )
    DELETE FROM public.asistentes
    WHERE id IN (
        SELECT id FROM duplicados WHERE posicion > 1
    );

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
