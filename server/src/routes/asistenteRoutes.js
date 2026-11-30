import express from 'express';

import {
  listarAsistentes,
  crearAsistente,
  actualizarAsistente,
  actualizarAsistencia,
  eliminarAsistente,
  importarAsistentes,
  obtenerEstadisticasAsistencia
} from '../controllers/asistenteController.js';
import {
  autorizarRoles,
  requiereContrasenaActualizada,
  verificarToken
} from '../middlewares/authMiddleware.js';
import { validarSolicitud } from '../middlewares/validarSolicitud.js';
import {
  actualizarAsistenciaSchema,
  actualizarAsistenteSchema,
  crearAsistenteSchema,
  importarAsistentesSchema
} from '../validations/asistente.validation.js';

// Premite acceder a eventoId definido en index.js
const router = express.Router({ mergeParams: true });

router.use(verificarToken, requiereContrasenaActualizada);

// Estadisticas evento
router.get('/estadisticas', obtenerEstadisticasAsistencia);

// Importacion masiva por staff, disponible para el administrador.
router.post(
  '/importar',
  autorizarRoles('admin'),
  validarSolicitud(importarAsistentesSchema),
  importarAsistentes
);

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
