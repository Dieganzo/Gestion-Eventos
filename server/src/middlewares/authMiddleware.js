import jwt from 'jsonwebtoken';
import pool from '../database/connection.js';

export const verificarToken = (req, res, next) => {
  const encabezadoAutorizacion = req.headers.authorization;
  const jwtSecret = process.env.JWT_SECRET;

  if (!jwtSecret) {
    return res.status(500).json({ error: 'Falta configurar JWT_SECRET en el archivo .env' });
  }

  if (!encabezadoAutorizacion?.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Token de autenticación requerido' });
  }

  const token = encabezadoAutorizacion.substring(7);

  try {
    req.usuario = jwt.verify(token, jwtSecret);
    return next();
  } catch {
    return res.status(401).json({ error: 'Token inválido o vencido' });
  }
};

export const autorizarRoles = (...rolesPermitidos) => (req, res, next) => {
  if (!rolesPermitidos.includes(req.usuario.rol)) {
    return res.status(403).json({ error: 'No tienes permisos para realizar esta acción' });
  }

  return next();
};

// Bloquea las funciones del sistema mientras la cuenta use una clave temporal.
export const requiereContrasenaActualizada = async (req, res, next) => {
  try {
    const resultado = await pool.query(
      `SELECT debe_cambiar_contrasena
       FROM usuarios
       WHERE id = $1`,
      [req.usuario.id]
    );

    if (resultado.rows.length === 0) {
      return res.status(401).json({ error: 'La cuenta ya no existe' });
    }

    if (resultado.rows[0].debe_cambiar_contrasena) {
      return res.status(403).json({
        error: 'Debes cambiar tu contrasena temporal antes de continuar',
        codigo: 'CAMBIO_CONTRASENA_REQUERIDO'
      });
    }

    return next();
  } catch (error) {
    console.error('Error al verificar el cambio de contrasena:', error);
    return res.status(500).json({
      error: 'No fue posible verificar el estado de la contrasena'
    });
  }
};
