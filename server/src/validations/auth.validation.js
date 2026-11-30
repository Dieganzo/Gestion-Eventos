import Joi from 'joi';

// En el login se compara la clave guardada, sin modificarla ni exigir un largo nuevo.
const credencialLogin = Joi.string().allow('').required().messages({
  'string.base': 'El correo y la contrasena son obligatorios',
  'any.required': 'El correo y la contrasena son obligatorios'
});

export const iniciarSesionSchema = Joi.object({
  correo: credencialLogin.trim(),
  contrasena: credencialLogin
}).required().unknown(true).messages({
  'object.base': 'El correo y la contrasena son obligatorios',
  'any.required': 'El correo y la contrasena son obligatorios'
});

export const cambiarContrasenaSchema = Joi.object({
  nuevaContrasena: Joi.string().min(8).required().messages({
    'string.base': 'La nueva contrasena debe tener al menos 8 caracteres',
    'string.empty': 'La nueva contrasena debe tener al menos 8 caracteres',
    'string.min': 'La nueva contrasena debe tener al menos 8 caracteres',
    'any.required': 'La nueva contrasena debe tener al menos 8 caracteres'
  })
}).required().unknown(true).messages({
  'object.base': 'Los datos deben enviarse como un objeto',
  'any.required': 'La nueva contrasena debe tener al menos 8 caracteres'
});
