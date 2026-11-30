// Acepta RUT con o sin puntos y guion, y los devuelve en un mismo formato.
export const normalizarRut = (rut) => {
  if (typeof rut !== 'string') {
    return null;
  }

  const limpio = rut.replace(/[.\s-]/g, '').toUpperCase();

  if (!/^[1-9]\d{0,7}[\dK]$/.test(limpio)) {
    return null;
  }

  const cuerpo = limpio.slice(0, -1);
  const digitoVerificador = limpio.slice(-1);
  const cuerpoConPuntos = cuerpo.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${cuerpoConPuntos}-${digitoVerificador}`;
};

// Valida solamente la estructura del RUT, sin calcular el digito verificador.
export const esRutValido = (rut) => {
  return normalizarRut(rut) !== null;
};
