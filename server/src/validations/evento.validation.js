import Joi from 'joi';

const datosEvento = Joi.object({
  nombre: Joi.string().trim().required().messages({
    'string.base': 'El nombre del evento es obligatorio',
    'string.empty': 'El nombre del evento es obligatorio',
    'any.required': 'El nombre del evento es obligatorio'
  }),
  descripcion: Joi.string().trim().allow('', null).optional().messages({
    'string.base': 'La descripcion del evento debe ser texto'
  })
}).required().unknown(true).messages({
  'object.base': 'Los datos deben enviarse como un objeto',
  'any.required': 'Los datos del evento son obligatorios'
});

export const crearEventoSchema = datosEvento;

export const actualizarEventoSchema = datosEvento;
