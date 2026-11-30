import Joi from 'joi';

const contrasenaTemporal = Joi.string().min(8).required().messages({
  'string.base': 'La contrasena temporal debe tener al menos 8 caracteres',
  'string.empty': 'La contrasena temporal debe tener al menos 8 caracteres',
  'string.min': 'La contrasena temporal debe tener al menos 8 caracteres',
  'any.required': 'La contrasena temporal debe tener al menos 8 caracteres'
});

const datosUsuario = Joi.object({
  nombre: Joi.string().trim().required().messages({
    'string.base': 'El nombre es obligatorio',
    'string.empty': 'El nombre es obligatorio',
    'any.required': 'El nombre es obligatorio'
  }),
  correo: Joi.string().trim().lowercase().required().messages({
    'string.base': 'El correo es obligatorio',
    'string.empty': 'El correo es obligatorio',
    'any.required': 'El correo es obligatorio'
  }),
  rol: Joi.string().valid('admin', 'staff').required().messages({
    'string.base': 'El rol debe ser admin o staff',
    'string.empty': 'El rol debe ser admin o staff',
    'any.only': 'El rol debe ser admin o staff',
    'any.required': 'El rol debe ser admin o staff'
  })
}).required().unknown(true).messages({
  'object.base': 'Los datos deben enviarse como un objeto',
  'any.required': 'Los datos del usuario son obligatorios'
});

export const crearUsuarioSchema = datosUsuario.keys({ contrasenaTemporal });

export const actualizarUsuarioSchema = datosUsuario;

export const restablecerContrasenaSchema = Joi.object({
  contrasenaTemporal
}).required().unknown(true).messages({
  'object.base': 'Los datos deben enviarse como un objeto',
  'any.required': 'La contrasena temporal debe tener al menos 8 caracteres'
});
