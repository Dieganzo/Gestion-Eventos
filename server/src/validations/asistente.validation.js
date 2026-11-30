import Joi from 'joi';
import { esRutValido } from '../helpers/rutHelper.js';

const datosAsistente = Joi.object({
  nombre: Joi.string().trim().allow('', null).optional().messages({
    'string.base': 'El nombre del asistente debe ser texto'
  }),
  rut: Joi.string().trim().required().custom((valor, helpers) => {
    if (!esRutValido(valor)) {
      return helpers.error('any.invalid');
    }

    return valor;
  }).messages({
    'string.base': 'El RUT del asistente es obligatorio',
    'string.empty': 'El RUT del asistente es obligatorio',
    'any.required': 'El RUT del asistente es obligatorio',
    'any.invalid': 'El RUT ingresado no es valido'
  }),
  staff_id: Joi.number().integer().positive().required().messages({
    'number.base': 'Debe seleccionar un staff responsable',
    'number.integer': 'Debe seleccionar un staff responsable',
    'number.positive': 'Debe seleccionar un staff responsable',
    'any.required': 'Debe seleccionar un staff responsable'
  })
}).required().unknown(true).messages({
  'object.base': 'Los datos deben enviarse como un objeto',
  'any.required': 'Los datos del asistente son obligatorios'
});

export const crearAsistenteSchema = datosAsistente;

export const actualizarAsistenteSchema = datosAsistente;

export const actualizarAsistenciaSchema = Joi.object({
  // strict() evita convertir los textos "true" y "false" en booleanos.
  asistio: Joi.boolean().strict().required().messages({
    'boolean.base': 'El campo asistio debe ser true o false',
    'any.required': 'El campo asistio debe ser true o false'
  })
}).required().unknown(true).messages({
  'object.base': 'Los datos deben enviarse como un objeto',
  'any.required': 'El campo asistio debe ser true o false'
});
