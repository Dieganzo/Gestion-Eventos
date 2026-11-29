import express from 'express';
import {
  actualizarUsuario,
  crearUsuario,
  eliminarUsuario,
  listarUsuarios,
  restablecerContrasena
} from '../controllers/usuarioController.js';
import {
  autorizarRoles,
  requiereContrasenaActualizada,
  verificarToken
} from '../middlewares/authMiddleware.js';

const router = express.Router();

router.use(
  verificarToken,
  requiereContrasenaActualizada,
  autorizarRoles('admin')
);

router.get('/', listarUsuarios);
router.post('/', crearUsuario);
router.put('/:id', actualizarUsuario);
router.patch('/:id/restablecer-contrasena', restablecerContrasena);
router.delete('/:id', eliminarUsuario);

export default router;
