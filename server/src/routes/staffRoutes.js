import express from 'express';

import {
  listarStaff,
  crearStaff,
  actualizarStaff,
  eliminarStaff
} from '../controllers/staffController.js';
import {
  autorizarRoles,
  requiereContrasenaActualizada,
  verificarToken
} from '../middlewares/authMiddleware.js';
import { validarSolicitud } from '../middlewares/validarSolicitud.js';
import {
  actualizarStaffSchema,
  crearStaffSchema
} from '../validations/staff.validation.js';

const router = express.Router();

router.use(verificarToken, requiereContrasenaActualizada, autorizarRoles('admin'));

//crud staff
router.get('/', listarStaff);
router.post('/', validarSolicitud(crearStaffSchema), crearStaff);
router.put('/:id', validarSolicitud(actualizarStaffSchema), actualizarStaff);
router.delete('/:id', eliminarStaff);

export default router;
