import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import CrearUsuarioModal from '../components/CrearUsuarioModal.jsx';
import EditarUsuarioModal from '../components/EditarUsuarioModal.jsx';
import EliminarUsuarioModal from '../components/EliminarUsuarioModal.jsx';
import RestablecerContrasenaModal from '../components/RestablecerContrasenaModal.jsx';
import { usuarioService } from '../services/usuarioService.js';
import '../styles/inicio.css';

const obtenerSesion = () => {
  const sesionGuardada = localStorage.getItem('sesion');
  return sesionGuardada ? JSON.parse(sesionGuardada) : null;
};

function GestionUsuarios() {
  const sesion = obtenerSesion();
  const usuarioActual = sesion?.usuario;
  const [usuarios, setUsuarios] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');
  const [mostrarCrear, setMostrarCrear] = useState(false);
  const [usuarioEditando, setUsuarioEditando] = useState(null);
  const [usuarioRestableciendo, setUsuarioRestableciendo] = useState(null);
  const [usuarioEliminando, setUsuarioEliminando] = useState(null);

  const cargarUsuarios = async () => {
    try {
      setCargando(true);
      setError('');
      const datos = await usuarioService.listar();
      setUsuarios(datos);
    } catch (errorActual) {
      setError(errorActual.message);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarUsuarios();
  }, []);

  const crearUsuario = async (datos) => {
    try {
      setGuardando(true);
      setError('');
      await usuarioService.crear(datos);
      setMostrarCrear(false);
      await cargarUsuarios();
    } catch (errorActual) {
      setError(errorActual.message);
    } finally {
      setGuardando(false);
    }
  };

  const editarUsuario = async (datos) => {
    try {
      setGuardando(true);
      setError('');
      await usuarioService.actualizar(usuarioEditando.id, datos);
      setUsuarioEditando(null);
      await cargarUsuarios();
    } catch (errorActual) {
      setError(errorActual.message);
    } finally {
      setGuardando(false);
    }
  };

  const restablecerContrasena = async (contrasenaTemporal) => {
    try {
      setGuardando(true);
      setError('');
      await usuarioService.restablecerContrasena(
        usuarioRestableciendo.id,
        contrasenaTemporal
      );
      setUsuarioRestableciendo(null);
      await cargarUsuarios();
    } catch (errorActual) {
      setError(errorActual.message);
    } finally {
      setGuardando(false);
    }
  };

  const eliminarUsuario = async () => {
    try {
      setGuardando(true);
      setError('');
      await usuarioService.eliminar(usuarioEliminando.id);
      setUsuarioEliminando(null);
      await cargarUsuarios();
    } catch (errorActual) {
      setError(errorActual.message);
    } finally {
      setGuardando(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#121216] px-4 py-10 text-zinc-100 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <header className="mb-10 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col items-start gap-2 sm:min-h-24 sm:flex-row sm:items-center sm:gap-5">
            <Link
              to="/inicio"
              className="inline-flex items-center gap-2 text-sm font-medium !text-[#B11226] transition-all duration-200 hover:-translate-x-1 hover:!text-[#8F0E20]"
            >
              <span className="text-lg">&larr;</span>
              <span>Volver a eventos</span>
            </Link>

            <div className="hidden h-9 w-1 rounded-full bg-gradient-to-b from-[#B11226] to-transparent sm:block" />

            <div>
              <h1 className="text-2xl font-bold text-white sm:text-3xl">Administrar usuarios</h1>
              <p className="mt-1 text-sm text-zinc-500">
                Crea cuentas con clave temporal y asigna sus permisos.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setMostrarCrear(true)}
            className="!m-0 inline-flex !w-auto items-center justify-center rounded-lg !bg-[#B11226] px-4 py-2.5 text-sm font-medium text-white transition hover:!bg-[#8F0E20]"
          >
            + Crear cuenta
          </button>
        </header>

        <div className="mb-8 h-0.5 rounded-full bg-gradient-to-r from-[#B11226] via-[#D64A5A] to-transparent" />

        {error && <p className="mensaje-error mb-5">{error}</p>}

        {cargando && <p className="text-zinc-400">Cargando usuarios...</p>}

        {!cargando && usuarios.length === 0 && (
          <p className="text-zinc-400">No hay cuentas registradas.</p>
        )}

        {!cargando && usuarios.length > 0 && (
          <section className="grid gap-4">
            {usuarios.map((usuario) => {
              const esPropioUsuario = usuario.id === usuarioActual?.id;

              return (
                <article
                  key={usuario.id}
                  className="rounded-xl border border-zinc-800 bg-zinc-900 p-5 sm:flex sm:items-center sm:justify-between"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-lg font-semibold text-white">{usuario.nombre}</h2>
                      <span className="rounded-full bg-zinc-800 px-2.5 py-1 text-xs font-medium text-zinc-300">
                        {usuario.rol}
                      </span>
                      {usuario.debe_cambiar_contrasena && (
                        <span className="rounded-full bg-amber-950 px-2.5 py-1 text-xs font-medium text-amber-300">
                          Clave temporal pendiente
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-sm text-zinc-400">{usuario.correo}</p>
                    {usuario.rol === 'staff' && (
                      <p className="mt-2 text-xs text-zinc-500">
                        {usuario.staff_id ? 'Perfil staff vinculado' : 'Sin perfil staff'}
                      </p>
                    )}
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2 sm:mt-0">
                    <button
                      type="button"
                      onClick={() => setUsuarioEditando(usuario)}
                      className="!m-0 !w-auto rounded-lg !bg-zinc-800 px-3 py-2 text-sm text-zinc-200 transition hover:!bg-zinc-700"
                    >
                      Editar
                    </button>
                    <button
                      type="button"
                      onClick={() => setUsuarioRestableciendo(usuario)}
                      className="!m-0 !w-auto rounded-lg !bg-zinc-800 px-3 py-2 text-sm text-zinc-200 transition hover:!bg-zinc-700"
                    >
                      Restablecer clave
                    </button>
                    {!esPropioUsuario && (
                      <button
                        type="button"
                        onClick={() => setUsuarioEliminando(usuario)}
                        className="!m-0 !w-auto rounded-lg !bg-[#5a1823] px-3 py-2 text-sm text-red-100 transition hover:!bg-[#7d1c2b]"
                      >
                        Eliminar
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </section>
        )}
      </div>

      {mostrarCrear && (
        <CrearUsuarioModal
          alCerrar={() => setMostrarCrear(false)}
          alCrear={crearUsuario}
          guardando={guardando}
        />
      )}

      {usuarioEditando && (
        <EditarUsuarioModal
          usuario={usuarioEditando}
          esPropioUsuario={usuarioEditando.id === usuarioActual?.id}
          alCerrar={() => setUsuarioEditando(null)}
          alEditar={editarUsuario}
          guardando={guardando}
        />
      )}

      {usuarioRestableciendo && (
        <RestablecerContrasenaModal
          usuario={usuarioRestableciendo}
          alCerrar={() => setUsuarioRestableciendo(null)}
          alRestablecer={restablecerContrasena}
          guardando={guardando}
        />
      )}

      {usuarioEliminando && (
        <EliminarUsuarioModal
          usuario={usuarioEliminando}
          alCerrar={() => setUsuarioEliminando(null)}
          alEliminar={eliminarUsuario}
          guardando={guardando}
        />
      )}
    </main>
  );
}

export default GestionUsuarios;
