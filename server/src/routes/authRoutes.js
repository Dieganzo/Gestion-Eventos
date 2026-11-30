import express from 'express';
import {
  cambiarContrasena,
  iniciarSesion,
  obtenerPerfil
} from '../controllers/authController.js';
import { verificarToken } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.post('/login', iniciarSesion);
router.get('/perfil', verificarToken, obtenerPerfil);
router.patch('/cambiar-contrasena', verificarToken, cambiarContrasena);

export default router;
