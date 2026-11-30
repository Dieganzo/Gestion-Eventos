import { apiFetch } from './api.js';

export const asistenteService = {
  listarPorEvento: (eventoId) =>
    apiFetch(`/eventos/${eventoId}/asistentes`),

  crear: (eventoId, nuevoAsistente) =>
    apiFetch(`/eventos/${eventoId}/asistentes`, {
      method: 'POST',
      body: JSON.stringify(nuevoAsistente)
    }),

  actualizar: (eventoId, asistenteId, datosActualizados) =>
    apiFetch(`/eventos/${eventoId}/asistentes/${asistenteId}`, {
      method: 'PUT',
      body: JSON.stringify(datosActualizados)
    }),

  eliminar: (eventoId, asistenteId) =>
    apiFetch(`/eventos/${eventoId}/asistentes/${asistenteId}`, {
      method: 'DELETE'
    }),

  actualizarAsistencia: (eventoId, asistenteId, asistio) =>
    apiFetch(`/eventos/${eventoId}/asistentes/${asistenteId}/asistencia`, {
      method: 'PATCH',
      body: JSON.stringify({ asistio })
    }),

  obtenerEstadisticas: (eventoId) =>
    apiFetch(`/eventos/${eventoId}/asistentes/estadisticas`)
};
