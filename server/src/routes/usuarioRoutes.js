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
import { validarSolicitud } from '../middlewares/validarSolicitud.js';
import {
  actualizarUsuarioSchema,
  crearUsuarioSchema,
  restablecerContrasenaSchema
} from '../validations/usuario.validation.js';

const router = express.Router();

router.use(
  verificarToken,
  requiereContrasenaActualizada,
  autorizarRoles('admin')
);

router.get('/', listarUsuarios);
router.post('/', validarSolicitud(crearUsuarioSchema), crearUsuario);
router.put('/:id', validarSolicitud(actualizarUsuarioSchema), actualizarUsuario);
router.patch(
  '/:id/restablecer-contrasena',
  validarSolicitud(restablecerContrasenaSchema),
  restablecerContrasena
);
router.delete('/:id', eliminarUsuario);

export default router;
