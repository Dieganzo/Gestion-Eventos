import pool from '../database/connection.js';
import { normalizarRut } from '../helpers/rutHelper.js';
import { calcularPorcentajeAsistencia } from '../helpers/asistenciaHelper.js';
import { procesarListaMasivaAsistentes } from '../utils/listaMasivaAsistentes.js';

// Verifica que exista un evento
const existeEvento = async (eventoId, cliente = pool) => {
  const resultado = await cliente.query(
    'SELECT id FROM evento WHERE id = $1',
    [eventoId]
  );

  return resultado.rows.length > 0;
};

// Verifica que exista un staff
const existeStaff = async (staffId, cliente = pool) => {
  const resultado = await cliente.query(
    'SELECT id FROM staff WHERE id = $1',
    [staffId]
  );

  return resultado.rows.length > 0;
};


// GET /api/eventos/:eventoId/asistentes
// Obtiene los asistentes de un evento
export const listarAsistentes = async (req, res) => {
  const { eventoId } = req.params;
  const { busqueda } = req.query;

  try {
    let consulta = `
      SELECT
        a.*,
        s.nombre AS staff_nombre
      FROM asistentes a
      INNER JOIN staff s ON a.staff_id = s.id
      WHERE a.evento_id = $1
    `;

    const parametros = [eventoId];

    // Filtro opcional por nombre o RUT.
    if (typeof busqueda === 'string' && busqueda.trim()) {
      consulta += `
        AND (
          a.nombre ILIKE $2
          OR a.rut ILIKE $2
          OR regexp_replace(a.rut, '[.[:space:]-]', '', 'g') ILIKE $3
        )
      `;

      parametros.push(`%${busqueda}%`);
      parametros.push(`%${busqueda.replace(/[.\s-]/g, '') || busqueda}%`);
    }

    consulta += ' ORDER BY a.nombre ASC NULLS LAST, a.rut ASC';

    const resultado = await pool.query(consulta, parametros);

    res.status(200).json(resultado.rows);
  } catch (error) {
    console.error('Error al obtener asistentes:', error);

    res.status(500).json({
      error: 'Error al obtener los asistentes'
    });
  }
};


// POST /api/eventos/:eventoId/asistentes
// Crea un asistente dentro de un evento
export const crearAsistente = async (req, res) => {
  const { eventoId } = req.params;
  const { nombre, rut, staff_id } = req.body;

  try {
    if (!(await existeEvento(eventoId))) {
      return res.status(404).json({
        error: 'El evento no existe'
      });
    }

    if (!(await existeStaff(staff_id))) {
      return res.status(404).json({
        error: 'El staff seleccionado no existe'
      });
    }

    const resultado = await pool.query(
      `INSERT INTO asistentes (evento_id, staff_id, nombre, rut)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [
        eventoId,
        staff_id,
        nombre?.trim() || null,
        normalizarRut(rut)
      ]
    );

    res.status(201).json(resultado.rows[0]);
  } catch (error) {
    if (error.code === '23505' && error.constraint === 'idx_asistentes_evento_rut') {
      return res.status(409).json({ error: 'Ya existe un asistente con ese RUT en este evento' });
    }

    console.error('Error al crear asistente:', error);

    res.status(500).json({
      error: 'Error al crear el asistente'
    });
  }
};


// POST /api/eventos/:eventoId/asistentes/importar
// Importa una lista completa para un mismo staff, sin guardar listas incompletas.
export const importarAsistentes = async (req, res) => {
  const { eventoId } = req.params;
  const { texto, staff_id } = req.body;
  const { asistentes, errores } = procesarListaMasivaAsistentes(texto);

  if (errores.length > 0) {
    return res.status(400).json({
      error: 'Revisa las lineas indicadas.',
      errores
    });
  }

  if (asistentes.length === 0) {
    return res.status(400).json({ error: 'La lista no contiene asistentes para importar' });
  }

  let cliente;
  let transaccionActiva = false;
  let asistenteEnProceso = null;
  let errorAlRevertir;

  try {
    cliente = await pool.connect();
    await cliente.query('BEGIN');
    transaccionActiva = true;

    if (!(await existeEvento(eventoId, cliente))) {
      await cliente.query('ROLLBACK');
      transaccionActiva = false;
      return res.status(404).json({ error: 'El evento no existe' });
    }

    if (!(await existeStaff(staff_id, cliente))) {
      await cliente.query('ROLLBACK');
      transaccionActiva = false;
      return res.status(404).json({ error: 'El staff seleccionado no existe' });
    }

    const rutsSinFormato = asistentes.map(({ rut }) => rut.replace(/[.-]/g, ''));
    const existentes = await cliente.query(
      `SELECT rut FROM asistentes
       WHERE evento_id = $1
         AND upper(regexp_replace(rut, '[.[:space:]-]', '', 'g')) = ANY($2::text[])`,
      [eventoId, rutsSinFormato]
    );
    const rutsRegistrados = new Set(existentes.rows.map(({ rut }) => normalizarRut(rut)));
    const erroresDuplicados = asistentes
      .filter(({ rut }) => rutsRegistrados.has(rut))
      .map(({ linea, rut }) => ({
        linea,
        mensaje: `En la linea ${linea} el RUT ${rut} ya esta registrado en este evento.`
      }));

    if (erroresDuplicados.length > 0) {
      await cliente.query('ROLLBACK');
      transaccionActiva = false;
      return res.status(409).json({
        error: 'Revisa los RUT repetidos.',
        errores: erroresDuplicados
      });
    }

    for (const asistente of asistentes) {
      asistenteEnProceso = asistente;
      await cliente.query(
        `INSERT INTO asistentes (evento_id, staff_id, nombre, rut)
         VALUES ($1, $2, $3, $4)`,
        [eventoId, staff_id, asistente.nombre, asistente.rut]
      );
    }

    await cliente.query('COMMIT');
    transaccionActiva = false;
    return res.status(201).json({
      cantidad: asistentes.length,
      mensaje: `Se importaron ${asistentes.length} asistentes correctamente`
    });
  } catch (error) {
    if (cliente && transaccionActiva) {
      try {
        await cliente.query('ROLLBACK');
      } catch (errorRollback) {
        errorAlRevertir = errorRollback;
        console.error('Error al revertir la importacion:', errorRollback);
      }
    }

    // El indice unico tambien protege si otra solicitud registra el RUT al mismo tiempo.
    if (error.code === '23505'
      && error.constraint === 'idx_asistentes_evento_rut'
      && asistenteEnProceso) {
      return res.status(409).json({
        error: 'Se detecto un RUT repetido durante la importacion.',
        errores: [{
          linea: asistenteEnProceso.linea,
          mensaje: `En la linea ${asistenteEnProceso.linea} el RUT ${asistenteEnProceso.rut} ya esta registrado en este evento.`
        }]
      });
    }

    console.error('Error al importar asistentes:', error);
    return res.status(500).json({ error: 'No fue posible completar la importacion de asistentes' });
  } finally {
    cliente?.release(errorAlRevertir);
  }
};


// PUT /api/eventos/:eventoId/asistentes/:asistenteId
// Actualiza datos del asistente
export const actualizarAsistente = async (req, res) => {
  const { eventoId, asistenteId } = req.params;
  const { nombre, rut, staff_id } = req.body;

  try {
    if (!(await existeStaff(staff_id))) {
      return res.status(404).json({
        error: 'El staff seleccionado no existe'
      });
    }

    const resultado = await pool.query(
      `UPDATE asistentes
       SET nombre = $1,
           rut = $2,
           staff_id = $3,
           actualizado_en = CURRENT_TIMESTAMP
       WHERE id = $4
         AND evento_id = $5
       RETURNING *`,
      [
        nombre?.trim() || null,
        normalizarRut(rut),
        staff_id,
        asistenteId,
        eventoId
      ]
    );

    if (resultado.rows.length === 0) {
      return res.status(404).json({
        error: 'Asistente no encontrado en este evento'
      });
    }

    res.status(200).json(resultado.rows[0]);
  } catch (error) {
    if (error.code === '23505' && error.constraint === 'idx_asistentes_evento_rut') {
      return res.status(409).json({ error: 'Ya existe un asistente con ese RUT en este evento' });
    }

    console.error('Error al actualizar asistente:', error);

    res.status(500).json({
      error: 'Error al actualizar el asistente'
    });
  }
};


// PATCH /api/eventos/:eventoId/asistentes/:asistenteId/asistencia
// Marca o desmarca asistencia
export const actualizarAsistencia = async (req, res) => {
  const { eventoId, asistenteId } = req.params;
  const { asistio } = req.body;

  try {
    const resultado = await pool.query(
      `UPDATE asistentes
       SET asistio = $1,
           asistio_en = $2,
           actualizado_en = CURRENT_TIMESTAMP
       WHERE id = $3
         AND evento_id = $4
       RETURNING *`,
      [
        asistio,
        asistio ? new Date() : null,
        asistenteId,
        eventoId
      ]
    );

    if (resultado.rows.length === 0) {
      return res.status(404).json({
        error: 'Asistente no encontrado en este evento'
      });
    }

    res.status(200).json(resultado.rows[0]);
  } catch (error) {
    console.error('Error al actualizar asistencia:', error);

    res.status(500).json({
      error: 'Error al actualizar la asistencia'
    });
  }
};


// DELETE /api/eventos/:eventoId/asistentes/:asistenteId
// Elimina un asistente del evento
export const eliminarAsistente = async (req, res) => {
  const { eventoId, asistenteId } = req.params;

  try {
    const resultado = await pool.query(
      `DELETE FROM asistentes
       WHERE id = $1
         AND evento_id = $2
       RETURNING *`,
      [asistenteId, eventoId]
    );

    if (resultado.rows.length === 0) {
      return res.status(404).json({
        error: 'Asistente no encontrado en este evento'
      });
    }

    res.status(200).json({
      mensaje: 'Asistente eliminado correctamente'
    });
  } catch (error) {
    console.error('Error al eliminar asistente:', error);

    res.status(500).json({
      error: 'Error al eliminar el asistente'
    });
  }
};


// GET /api/eventos/:eventoId/asistentes/estadisticas
// Funcionalidad extra: devuelve resumen de asistencia.
export const obtenerEstadisticasAsistencia = async (req, res) => {
  const { eventoId } = req.params;

  try {
    const resultado = await pool.query(
      `SELECT
        COUNT(*)::int AS total,
        COUNT(*) FILTER (WHERE asistio = true)::int AS asistieron,
        COUNT(*) FILTER (WHERE asistio = false)::int AS no_asistieron
       FROM asistentes
       WHERE evento_id = $1`,
      [eventoId]
    );

    const estadisticas = resultado.rows[0];

    const porcentaje = calcularPorcentajeAsistencia(
    estadisticas.total,
    estadisticas.asistieron
    );

    res.status(200).json({
      ...estadisticas,
      porcentaje_asistencia: porcentaje
    });
  } catch (error) {
    console.error('Error al obtener estadísticas:', error);

    res.status(500).json({
      error: 'Error al obtener estadísticas de asistencia'
    });
  }
};
