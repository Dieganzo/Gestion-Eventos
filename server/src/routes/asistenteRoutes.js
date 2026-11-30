import express from 'express';

import {
  listarAsistentes,
  crearAsistente,
  actualizarAsistente,
  actualizarAsistencia,
  eliminarAsistente,
  obtenerEstadisticasAsistencia
} from '../controllers/asistenteController.js';
import {
  requiereContrasenaActualizada,
  verificarToken
} from '../middlewares/authMiddleware.js';
import { validarSolicitud } from '../middlewares/validarSolicitud.js';
import {
  actualizarAsistenciaSchema,
  actualizarAsistenteSchema,
  crearAsistenteSchema
} from '../validations/asistente.validation.js';

// Premite acceder a eventoId definido en index.js
const router = express.Router({ mergeParams: true });

router.use(verificarToken, requiereContrasenaActualizada);

// Estadisticas evento
router.get('/estadisticas', obtenerEstadisticasAsistencia);

// CRUD asistentes
router.get('/', listarAsistentes);
router.post('/', validarSolicitud(crearAsistenteSchema), crearAsistente);
router.put('/:asistenteId', validarSolicitud(actualizarAsistenteSchema), actualizarAsistente);
router.patch(
  '/:asistenteId/asistencia',
  validarSolicitud(actualizarAsistenciaSchema),
  actualizarAsistencia
);
router.delete('/:asistenteId', eliminarAsistente);

export default router;
