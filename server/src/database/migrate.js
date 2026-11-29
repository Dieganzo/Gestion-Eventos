import { readdir, readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import pool from './connection.js';

const carpetaMigraciones = fileURLToPath(new URL('../../../database/migrations/', import.meta.url));
let cliente;

try {
  const archivos = (await readdir(carpetaMigraciones, { withFileTypes: true }))
    .filter((archivo) => archivo.isFile() && /^\d+_.+\.sql$/.test(archivo.name))
    .map((archivo) => archivo.name)
    .sort();

  cliente = await pool.connect();
  await cliente.query('BEGIN');

  // Evita que dos procesos apliquen las mismas migraciones al mismo tiempo.
  await cliente.query('SELECT pg_advisory_xact_lock(276441)');
  await cliente.query(`
    CREATE TABLE IF NOT EXISTS public.migraciones (
      archivo varchar(255) PRIMARY KEY,
      aplicado_en timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
    )
  `);

  for (const archivo of archivos) {
    const aplicada = await cliente.query(
      'SELECT archivo FROM public.migraciones WHERE archivo = $1',
      [archivo]
    );

    if (aplicada.rows.length > 0) {
      continue;
    }

    const sql = await readFile(path.join(carpetaMigraciones, archivo), 'utf8');
    await cliente.query(sql);
    await cliente.query('INSERT INTO public.migraciones (archivo) VALUES ($1)', [archivo]);
    console.log(`Migracion preparada: ${archivo}`);
  }

  await cliente.query('COMMIT');
  console.log('Base de datos actualizada.');
} catch (error) {
  if (cliente) {
    await cliente.query('ROLLBACK');
  }

  console.error('No se pudieron aplicar las migraciones:', error.message);
  process.exitCode = 1;
} finally {
  cliente?.release();
  await pool.end();
}
