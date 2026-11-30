import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiFetch } from '../services/api.js';
import CampoContrasena from '../components/CampoContrasena.jsx';

function CambiarContrasena() {
  const navegar = useNavigate();
  const [nuevaContrasena, setNuevaContrasena] = useState('');
  const [confirmacion, setConfirmacion] = useState('');
  const [error, setError] = useState('');
  const [guardando, setGuardando] = useState(false);

  const cambiarContrasena = async (evento) => {
    evento.preventDefault();
    setError('');

    if (nuevaContrasena !== confirmacion) {
      setError('Las contrasenas no coinciden');
      return;
    }

    try {
      setGuardando(true);
      const respuesta = await apiFetch('/auth/cambiar-contrasena', {
        method: 'PATCH',
        body: JSON.stringify({ nuevaContrasena })
      });
      const sesion = JSON.parse(localStorage.getItem('sesion'));

      localStorage.setItem('sesion', JSON.stringify({
        ...sesion,
        usuario: respuesta.usuario
      }));
      navegar('/inicio');
    } catch (errorActual) {
      setError(errorActual.message);
    } finally {
      setGuardando(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#121216] px-4">
      <form onSubmit={cambiarContrasena} className="w-full max-w-sm space-y-4 rounded-2xl bg-zinc-900 p-7 shadow-2xl">
        <div>
          <h1 className="text-2xl font-bold text-white">Crea tu contrasena personal</h1>
          <p className="mt-2 text-sm text-zinc-400">
            Por seguridad, debes reemplazar la contrasena temporal antes de continuar.
          </p>
        </div>

        <div>
          <label htmlFor="nuevaContrasena" className="mb-1 block text-sm text-zinc-300">
            Nueva contrasena
          </label>
          <CampoContrasena
            id="nuevaContrasena"
            minLength="8"
            value={nuevaContrasena}
            onChange={(evento) => setNuevaContrasena(evento.target.value)}
            className="w-full rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2.5 text-white focus:border-red-600 focus:outline-none"
            required
            autoFocus
          />
        </div>

        <div>
          <label htmlFor="confirmacionContrasena" className="mb-1 block text-sm text-zinc-300">
            Confirmar nueva contrasena
          </label>
          <CampoContrasena
            id="confirmacionContrasena"
            minLength="8"
            value={confirmacion}
            onChange={(evento) => setConfirmacion(evento.target.value)}
            className="w-full rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2.5 text-white focus:border-red-600 focus:outline-none"
            required
          />
        </div>

        {error && <p className="text-sm text-red-400">{error}</p>}

        <button
          type="submit"
          disabled={guardando}
          className="w-full rounded-lg !bg-[#B11226] py-2.5 text-sm font-medium text-white transition hover:!bg-[#8F0E20] disabled:opacity-60"
        >
          {guardando ? 'Guardando...' : 'Guardar contrasena'}
        </button>
      </form>
    </main>
  );
}

export default CambiarContrasena;
