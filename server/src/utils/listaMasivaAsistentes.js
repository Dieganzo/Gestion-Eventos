import { normalizarRut } from '../helpers/rutHelper.js';
import { asistenteImportadoSchema } from '../validations/asistente.validation.js';

const extraerAsistente = (contenido) => {
  const rutSolo = normalizarRut(contenido);

  if (rutSolo) {
    return { nombre: null, rut: rutSolo };
  }

  const alInicio = contenido.match(/^([0-9][0-9.\s-]*[0-9kK])\s+(.+)$/);
  const alFinal = contenido.match(/^(.+?)\s+([0-9][0-9.\s-]*[0-9kK])$/);

  const candidatos = [
    { nombre: alInicio?.[2], rut: normalizarRut(alInicio?.[1]) },
    { nombre: alFinal?.[1], rut: normalizarRut(alFinal?.[2]) }
  ].filter((candidato) => candidato.rut !== null);

  if (candidatos.length !== 1) {
    return null;
  }

  const candidato = candidatos[0];

  // Una linea con dos documentos no representa a una sola persona.
  if (normalizarRut(candidato.nombre)) {
    return null;
  }

  return candidato;
};

export const procesarListaMasivaAsistentes = (texto) => {
  const asistentes = [];
  const errores = [];
  const rutsEncontrados = new Map();

  texto.split(/\r\n|\n|\r/).forEach((contenidoOriginal, indice) => {
    const linea = indice + 1;
    const contenido = contenidoOriginal.trim();

    if (!contenido) return;

    const asistente = extraerAsistente(contenido);

    if (!asistente) {
      errores.push({
        linea,
        mensaje: `En la linea ${linea} agrega un solo RUT con formato valido, por favor. Puede ir solo, antes o despues del nombre.`
      });
      return;
    }

    const { error, value } = asistenteImportadoSchema.validate(asistente);

    if (error) {
      errores.push({ linea, mensaje: `En la linea ${linea}: ${error.details[0].message}` });
      return;
    }

    if (rutsEncontrados.has(value.rut)) {
      errores.push({
        linea,
        mensaje: `En la linea ${linea} el RUT ${value.rut} ya aparece en la linea ${rutsEncontrados.get(value.rut)}.`
      });
      return;
    }

    rutsEncontrados.set(value.rut, linea);
    asistentes.push({ linea, nombre: value.nombre?.trim() || null, rut: value.rut });
  });

  return { asistentes, errores };
};
