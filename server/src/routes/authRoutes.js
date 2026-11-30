import express from 'express';
import {
  cambiarContrasena,
  iniciarSesion,
  obtenerPerfil
} from '../controllers/authController.js';
import { verificarToken } from '../middlewares/authMiddleware.js';
import { validarSolicitud } from '../middlewares/validarSolicitud.js';
import {
  cambiarContrasenaSchema,
  iniciarSesionSchema
} from '../validations/auth.validation.js';

const router = express.Router();

router.post('/login', validarSolicitud(iniciarSesionSchema), iniciarSesion);
router.get('/perfil', verificarToken, obtenerPerfil);
router.patch(
  '/cambiar-contrasena',
  verificarToken,
  validarSolicitud(cambiarContrasenaSchema),
  cambiarContrasena
);

export default router;
