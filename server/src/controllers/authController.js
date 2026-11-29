import {
  compararContrasena,
  encriptarContrasena
} from '../helpers/bcryptHelper.js';
import jwt from 'jsonwebtoken';
import pool from '../database/connection.js';

// POST /api/auth/registro
// Crea usuarios con rol staff. El rol admin se asigna de forma controlada.
export const registrarUsuario = async (req, res) => {
  const { nombre, correo, contrasena } = req.body;

  if (typeof nombre !== 'string' || !nombre.trim()) {
    return res.status(400).json({ error: 'El nombre es obligatorio' });
  }

  if (typeof correo !== 'string' || !correo.trim()) {
    return res.status(400).json({ error: 'El correo es obligatorio' });
  }

  if (typeof contrasena !== 'string' || contrasena.length < 8) {
    return res.status(400).json({
      error: 'La contraseña debe tener al menos 8 caracteres'
    });
  }

  const nombreLimpio = nombre.trim();
  const correoLimpio = correo.trim().toLowerCase();
  const contrasenaHash = await encriptarContrasena(contrasena);
  const cliente = await pool.connect();

  try {
    await cliente.query('BEGIN');

    const usuarioExistente = await cliente.query(
      'SELECT id FROM usuarios WHERE LOWER(correo) = LOWER($1)',
      [correoLimpio]
    );

    if (usuarioExistente.rows.length > 0) {
      await cliente.query('ROLLBACK');

      return res.status(409).json({
        error: 'Ya existe un usuario con ese correo'
      });
    }

    const resultadoUsuario = await cliente.query(
      `INSERT INTO usuarios (nombre, correo, contrasena_hash, rol)
       VALUES ($1, $2, $3, 'staff')
       RETURNING id, nombre, correo, rol, creado_en`,
      [nombreLimpio, correoLimpio, contrasenaHash]
    );

    const usuario = resultadoUsuario.rows[0];

    const resultadoStaff = await cliente.query(
      `INSERT INTO staff (nombre, usuario_id)
       VALUES ($1, $2)
       RETURNING id, nombre, usuario_id`,
      [nombreLimpio, usuario.id]
    );

    await cliente.query('COMMIT');

    return res.status(201).json({
      ...usuario,
      staff: resultadoStaff.rows[0]
    });
  } catch (error) {
    await cliente.query('ROLLBACK');

    console.error('Error al registrar usuario:', error);

    return res.status(500).json({
      error: 'Error al registrar el usuario'
    });
  } finally {
    cliente.release();
  }
};

// POST /api/auth/login
export const iniciarSesion = async (req, res) => {
  const { correo, contrasena } = req.body;
  const jwtSecret = process.env.JWT_SECRET;

  if (!jwtSecret) {
    return res.status(500).json({ error: 'Falta configurar JWT_SECRET en el archivo .env' });
  }

  if (typeof correo !== 'string' || typeof contrasena !== 'string') {
    return res.status(400).json({ error: 'El correo y la contraseña son obligatorios' });
  }

  try {
    const resultado = await pool.query(
      `SELECT id, nombre, correo, contrasena_hash, rol, debe_cambiar_contrasena
       FROM usuarios
       WHERE LOWER(correo) = LOWER($1)`,
      [correo.trim()]
    );
    const usuario = resultado.rows[0];

    if (!usuario || !(await compararContrasena(contrasena, usuario.contrasena_hash))) {
      return res.status(401).json({ error: 'Correo o contraseña incorrectos' });
    }

    const token = jwt.sign(
      { id: usuario.id, correo: usuario.correo, rol: usuario.rol },
      jwtSecret,
      { expiresIn: '8h' }
    );

    return res.status(200).json({
      token,
      usuario: {
        id: usuario.id,
        nombre: usuario.nombre,
        correo: usuario.correo,
        rol: usuario.rol,
        debe_cambiar_contrasena: usuario.debe_cambiar_contrasena
      }
    });
  } catch (error) {
    console.error('Error al iniciar sesión:', error);
    return res.status(500).json({ error: 'Error al iniciar sesión' });
  }
};

// GET /api/auth/perfil
export const obtenerPerfil = async (req, res) => {
  return res.status(200).json({ usuario: req.usuario });
};

// PATCH /api/auth/cambiar-contrasena
export const cambiarContrasena = async (req, res) => {
  const { nuevaContrasena } = req.body;

  if (typeof nuevaContrasena !== 'string' || nuevaContrasena.length < 8) {
    return res.status(400).json({
      error: 'La nueva contrasena debe tener al menos 8 caracteres'
    });
  }

  try {
    const contrasenaHash = await encriptarContrasena(nuevaContrasena);
    const resultado = await pool.query(
      `UPDATE usuarios
       SET contrasena_hash = $1,
           debe_cambiar_contrasena = false,
           actualizado_en = CURRENT_TIMESTAMP
       WHERE id = $2
       RETURNING id, nombre, correo, rol, debe_cambiar_contrasena`,
      [contrasenaHash, req.usuario.id]
    );

    if (resultado.rows.length === 0) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }

    return res.status(200).json({ usuario: resultado.rows[0] });
  } catch (error) {
    console.error('Error al cambiar contrasena:', error);
    return res.status(500).json({ error: 'No fue posible cambiar la contrasena' });
  }
};
