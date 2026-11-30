import Joi from 'joi';

const datosStaff = Joi.object({
  nombre: Joi.string().trim().required().messages({
    'string.base': 'El nombre del staff es obligatorio',
    'string.empty': 'El nombre del staff es obligatorio',
    'any.required': 'El nombre del staff es obligatorio'
  })
}).required().unknown(true).messages({
  'object.base': 'Los datos deben enviarse como un objeto',
  'any.required': 'Los datos del staff son obligatorios'
});

export const crearStaffSchema = datosStaff;

export const actualizarStaffSchema = datosStaff;
