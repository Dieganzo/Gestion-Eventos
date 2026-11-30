import pool from '../database/connection.js';
import { encriptarContrasena } from '../helpers/bcryptHelper.js';

const rolesValidos = ['admin', 'staff'];

const validarDatosUsuario = ({ nombre, correo, rol }) => {
  if (typeof nombre !== 'string' || !nombre.trim()) {
    return 'El nombre es obligatorio';
  }

  if (typeof correo !== 'string' || !correo.trim()) {
    return 'El correo es obligatorio';
  }

  if (!rolesValidos.includes(rol)) {
    return 'El rol debe ser admin o staff';
  }

  return null;
};

const existeNombreStaff = async (cliente, nombre, idExcluido = null) => {
  const parametros = [nombre];
  let consulta = 'SELECT id FROM staff WHERE LOWER(nombre) = LOWER($1)';

  if (idExcluido) {
    consulta += ' AND id <> $2';
    parametros.push(idExcluido);
  }

  const resultado = await cliente.query(consulta, parametros);
  return resultado.rows.length > 0;
};

// GET /api/usuarios
export const listarUsuarios = async (_req, res) => {
  try {
    const resultado = await pool.query(
      `SELECT
         u.id,
         u.nombre,
         u.correo,
         u.rol,
         u.debe_cambiar_contrasena,
         u.creado_en,
         s.id AS staff_id
       FROM usuarios u
       LEFT JOIN staff s ON s.usuario_id = u.id
       ORDER BY u.nombre ASC`
    );

    return res.status(200).json(resultado.rows);
  } catch (error) {
    console.error('Error al listar usuarios:', error);
    return res.status(500).json({ error: 'No fue posible obtener los usuarios' });
  }
};

// POST /api/usuarios
// Crea una cuenta y, cuando es staff, su perfil responsable de listas.
export const crearUsuario = async (req, res) => {
  const { nombre, correo, contrasenaTemporal, rol } = req.body;
  const errorValidacion = validarDatosUsuario({ nombre, correo, rol });

  if (errorValidacion) {
    return res.status(400).json({ error: errorValidacion });
  }

  if (typeof contrasenaTemporal !== 'string' || contrasenaTemporal.length < 8) {
    return res.status(400).json({
      error: 'La contrasena temporal debe tener al menos 8 caracteres'
    });
  }

  const nombreLimpio = nombre.trim();
  const correoLimpio = correo.trim().toLowerCase();
  const cliente = await pool.connect();

  try {
    await cliente.query('BEGIN');

    const correoExistente = await cliente.query(
      'SELECT id FROM usuarios WHERE LOWER(correo) = LOWER($1)',
      [correoLimpio]
    );

    if (correoExistente.rows.length > 0) {
      await cliente.query('ROLLBACK');
      return res.status(409).json({ error: 'Ya existe un usuario con ese correo' });
    }

    if (rol === 'staff' && await existeNombreStaff(cliente, nombreLimpio)) {
      await cliente.query('ROLLBACK');
      return res.status(409).json({ error: 'Ya existe un staff con ese nombre' });
    }

    const contrasenaHash = await encriptarContrasena(contrasenaTemporal);
    const resultadoUsuario = await cliente.query(
      `INSERT INTO usuarios
       (nombre, correo, contrasena_hash, rol, debe_cambiar_contrasena)
       VALUES ($1, $2, $3, $4, true)
       RETURNING id, nombre, correo, rol, debe_cambiar_contrasena, creado_en`,
      [nombreLimpio, correoLimpio, contrasenaHash, rol]
    );

    const usuario = resultadoUsuario.rows[0];
    let staff = null;

    if (rol === 'staff') {
      const resultadoStaff = await cliente.query(
        `INSERT INTO staff (nombre, usuario_id)
         VALUES ($1, $2)
         RETURNING id, nombre, usuario_id`,
        [nombreLimpio, usuario.id]
      );
      staff = resultadoStaff.rows[0];
    }

    await cliente.query('COMMIT');
    return res.status(201).json({ ...usuario, staff });
  } catch (error) {
    await cliente.query('ROLLBACK');
    console.error('Error al crear usuario:', error);
    return res.status(500).json({ error: 'No fue posible crear el usuario' });
  } finally {
    cliente.release();
  }
};

// PUT /api/usuarios/:id
export const actualizarUsuario = async (req, res) => {
  const { id } = req.params;
  const { nombre, correo, rol } = req.body;
  const errorValidacion = validarDatosUsuario({ nombre, correo, rol });

  if (errorValidacion) {
    return res.status(400).json({ error: errorValidacion });
  }

  if (Number(id) === req.usuario.id && rol !== req.usuario.rol) {
    return res.status(400).json({ error: 'No puedes cambiar tu propio rol' });
  }

  const nombreLimpio = nombre.trim();
  const correoLimpio = correo.trim().toLowerCase();
  const cliente = await pool.connect();

  try {
    await cliente.query('BEGIN');

    const existente = await cliente.query(
      `SELECT u.id, s.id AS staff_id
       FROM usuarios u
       LEFT JOIN staff s ON s.usuario_id = u.id
       WHERE u.id = $1
       FOR UPDATE OF u`,
      [id]
    );

    if (existente.rows.length === 0) {
      await cliente.query('ROLLBACK');
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }

    const usuarioAnterior = existente.rows[0];
    const correoExistente = await cliente.query(
      'SELECT id FROM usuarios WHERE LOWER(correo) = LOWER($1) AND id <> $2',
      [correoLimpio, id]
    );

    if (correoExistente.rows.length > 0) {
      await cliente.query('ROLLBACK');
      return res.status(409).json({ error: 'Ya existe otro usuario con ese correo' });
    }

    if ((rol === 'staff' || usuarioAnterior.staff_id)
      && await existeNombreStaff(cliente, nombreLimpio, usuarioAnterior.staff_id)) {
      await cliente.query('ROLLBACK');
      return res.status(409).json({ error: 'Ya existe otro staff con ese nombre' });
    }

    const resultadoUsuario = await cliente.query(
      `UPDATE usuarios
       SET nombre = $1,
           correo = $2,
           rol = $3,
           actualizado_en = CURRENT_TIMESTAMP
       WHERE id = $4
       RETURNING id, nombre, correo, rol, debe_cambiar_contrasena`,
      [nombreLimpio, correoLimpio, rol, id]
    );

    let staffId = usuarioAnterior.staff_id;

    if (staffId) {
      await cliente.query(
        `UPDATE staff
         SET nombre = $1,
             actualizado_en = CURRENT_TIMESTAMP
         WHERE id = $2`,
        [nombreLimpio, staffId]
      );
    } else if (rol === 'staff') {
      const resultadoStaff = await cliente.query(
        `INSERT INTO staff (nombre, usuario_id)
         VALUES ($1, $2)
         RETURNING id`,
        [nombreLimpio, id]
      );
      staffId = resultadoStaff.rows[0].id;
    }

    await cliente.query('COMMIT');
    return res.status(200).json({ ...resultadoUsuario.rows[0], staff_id: staffId });
  } catch (error) {
    await cliente.query('ROLLBACK');
    console.error('Error al actualizar usuario:', error);
    return res.status(500).json({ error: 'No fue posible actualizar el usuario' });
  } finally {
    cliente.release();
  }
};

// PATCH /api/usuarios/:id/restablecer-contrasena
export const restablecerContrasena = async (req, res) => {
  const { id } = req.params;
  const { contrasenaTemporal } = req.body;

  if (typeof contrasenaTemporal !== 'string' || contrasenaTemporal.length < 8) {
    return res.status(400).json({
      error: 'La contrasena temporal debe tener al menos 8 caracteres'
    });
  }

  try {
    const contrasenaHash = await encriptarContrasena(contrasenaTemporal);
    const resultado = await pool.query(
      `UPDATE usuarios
       SET contrasena_hash = $1,
           debe_cambiar_contrasena = true,
           actualizado_en = CURRENT_TIMESTAMP
       WHERE id = $2
       RETURNING id, nombre, correo, rol, debe_cambiar_contrasena`,
      [contrasenaHash, id]
    );

    if (resultado.rows.length === 0) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }

    return res.status(200).json(resultado.rows[0]);
  } catch (error) {
    console.error('Error al restablecer contrasena:', error);
    return res.status(500).json({ error: 'No fue posible restablecer la contrasena' });
  }
};

// DELETE /api/usuarios/:id
export const eliminarUsuario = async (req, res) => {
  const { id } = req.params;

  if (Number(id) === req.usuario.id) {
    return res.status(400).json({ error: 'No puedes eliminar tu propia cuenta' });
  }

  try {
    const resultado = await pool.query(
      `SELECT
         u.id,
         s.id AS staff_id,
         COUNT(a.id)::int AS asistentes_asociados
       FROM usuarios u
       LEFT JOIN staff s ON s.usuario_id = u.id
       LEFT JOIN asistentes a ON a.staff_id = s.id
       WHERE u.id = $1
       GROUP BY u.id, s.id`,
      [id]
    );

    if (resultado.rows.length === 0) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }

    if (resultado.rows[0].asistentes_asociados > 0) {
      return res.status(409).json({
        error: 'No se puede eliminar: el staff tiene asistentes asociados'
      });
    }

    await pool.query('DELETE FROM usuarios WHERE id = $1', [id]);
    return res.status(200).json({ mensaje: 'Usuario eliminado correctamente' });
  } catch (error) {
    console.error('Error al eliminar usuario:', error);
    return res.status(500).json({ error: 'No fue posible eliminar el usuario' });
  }
};
