// Revisa el cuerpo de la solicitud antes de ejecutar el controller.
export const validarSolicitud = (esquema) => (req, res, next) => {
  const { error, value } = esquema.validate(req.body, { abortEarly: true });

  if (error) {
    return res.status(400).json({ error: error.details[0].message });
  }

  // Usa los datos que Joi ya limpio, por ejemplo con trim() y lowercase().
  req.body = value;
  return next();
};
