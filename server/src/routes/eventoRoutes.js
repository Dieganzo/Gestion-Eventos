import express from 'express';

import {
  listarEventos,
  obtenerEventoPorId,
  crearEvento,
  actualizarEvento,
  eliminarEvento
} from '../controllers/eventoController.js';
import {
  autorizarRoles,
  requiereContrasenaActualizada,
  verificarToken
} from '../middlewares/authMiddleware.js';
import { validarSolicitud } from '../middlewares/validarSolicitud.js';
import {
  actualizarEventoSchema,
  crearEventoSchema
} from '../validations/evento.validation.js';

const router = express.Router();

router.use(verificarToken, requiereContrasenaActualizada, autorizarRoles('admin'));

// crud eventos
router.get('/', listarEventos);
router.post('/', validarSolicitud(crearEventoSchema), crearEvento);
router.get('/:id', obtenerEventoPorId);
router.put('/:id', validarSolicitud(actualizarEventoSchema), actualizarEvento);
router.delete('/:id', eliminarEvento);

export default router;
