import { apiFetch } from './api.js';

export const usuarioService = {
  listar: () => apiFetch('/usuarios'),
  crear: (datos) => apiFetch('/usuarios', {
    method: 'POST',
    body: JSON.stringify(datos)
  }),
  actualizar: (id, datos) => apiFetch(`/usuarios/${id}`, {
    method: 'PUT',
    body: JSON.stringify(datos)
  }),
  restablecerContrasena: (id, contrasenaTemporal) => apiFetch(
    `/usuarios/${id}/restablecer-contrasena`,
    {
      method: 'PATCH',
      body: JSON.stringify({ contrasenaTemporal })
    }
  ),
  eliminar: (id) => apiFetch(`/usuarios/${id}`, { method: 'DELETE' })
};
