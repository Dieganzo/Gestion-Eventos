import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { eventoService } from '../services/eventoService.js';
import { asistenteService } from '../services/asistenteService.js';
import { staffService } from '../services/staffService.js';
import CrearAsistenteModal from '../components/CrearAsistenteModal.jsx';
import EliminarAsistenteModal from '../components/EliminarAsistenteModal.jsx';
import ImportarAsistentesModal from '../components/ImportarAsistentesModal.jsx';
import '../styles/detalle-evento.css';

function DetalleEvento() {
  const { id } = useParams();
  const sesion = JSON.parse(localStorage.getItem('sesion') || 'null');
  const esAdmin = sesion?.usuario?.rol === 'admin';

  const [evento, setEvento] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  const [asistentes, setAsistentes] = useState([]);
  const [cargandoAsistentes, setCargandoAsistentes] = useState(true);
  const [errorAsistentes, setErrorAsistentes] = useState('');

  const [estadisticas, setEstadisticas] = useState(null);
  const [cargandoEstadisticas, setCargandoEstadisticas] = useState(true);
  const [errorEstadisticas, setErrorEstadisticas] = useState('');

  const [staff, setStaff] = useState([]);
  const [mostrarModalAsistente, setMostrarModalAsistente] = useState(false);
  const [mostrarModalImportacion, setMostrarModalImportacion] = useState(false);
  const [guardandoAsistente, setGuardandoAsistente] = useState(false);
  const [asistenteEditando, setAsistenteEditando] = useState(null);
  const [asistenteEliminando, setAsistenteEliminando] = useState(null);
  const [errorModalAsistente, setErrorModalAsistente] = useState('');

  const [busqueda, setBusqueda] = useState('');
  const [tipoBusqueda, setTipoBusqueda] = useState('asistente');

  const cargarEvento = async () => {
    try {
      setCargando(true);
      setError('');

      const datos = await eventoService.obtenerPorId(id);
      setEvento(datos);
    } catch (errorActual) {
      setError(errorActual.message);
    } finally {
      setCargando(false);
    }
  };

  const cargarAsistentes = async () => {
    try {
      setCargandoAsistentes(true);
      setErrorAsistentes('');

      const datos = await asistenteService.listarPorEvento(id);
      setAsistentes(datos);
    } catch (errorActual) {
      setErrorAsistentes(errorActual.message);
    } finally {
      setCargandoAsistentes(false);
    }
  };

  const cargarEstadisticas = async () => {
    try {
      setCargandoEstadisticas(true);
      setErrorEstadisticas('');

      const datos = await asistenteService.obtenerEstadisticas(id);
      setEstadisticas(datos);
    } catch (errorActual) {
      setErrorEstadisticas(errorActual.message);
    } finally {
      setCargandoEstadisticas(false);
    }
  };

  const cargarStaff = async () => {
    try {
      const datos = await staffService.listar();
      setStaff(datos);
    } catch (errorActual) {
      setErrorAsistentes(errorActual.message);
    }
  };

  const crearAsistente = async (nuevoAsistente) => {
    if (guardandoAsistente) return;

    try {
      setGuardandoAsistente(true);
      setErrorModalAsistente('');

      await asistenteService.crear(id, nuevoAsistente);

      setMostrarModalAsistente(false);

      await cargarAsistentes();
      await cargarEstadisticas();
    } catch (errorActual) {
      setErrorModalAsistente(errorActual.message);
    } finally {
      setGuardandoAsistente(false);
    }
  };

  const importarAsistentes = async (datosImportacion) => {
    if (guardandoAsistente) return;

    try {
      setGuardandoAsistente(true);

      await asistenteService.importar(id, datosImportacion);
      setMostrarModalImportacion(false);

      await cargarAsistentes();
      await cargarEstadisticas();
    } finally {
      // El modal recibe el error para mostrarlo sin borrar la lista pegada.
      setGuardandoAsistente(false);
    }
  };

  const actualizarAsistente = async (datosActualizados) => {
    if (!asistenteEditando || guardandoAsistente) return;

    try {
      setGuardandoAsistente(true);
      setErrorModalAsistente('');

      await asistenteService.actualizar(id, asistenteEditando.id, datosActualizados);
      setAsistenteEditando(null);

      await cargarAsistentes();
      await cargarEstadisticas();
    } catch (errorActual) {
      setErrorModalAsistente(errorActual.message);
    } finally {
      setGuardandoAsistente(false);
    }
  };

  const eliminarAsistente = async () => {
    if (!asistenteEliminando || guardandoAsistente) return;

    try {
      setGuardandoAsistente(true);
      setErrorModalAsistente('');

      await asistenteService.eliminar(id, asistenteEliminando.id);
      setAsistenteEliminando(null);

      await cargarAsistentes();
      await cargarEstadisticas();
    } catch (errorActual) {
      setErrorModalAsistente(errorActual.message);
    } finally {
      setGuardandoAsistente(false);
    }
  };

  const cambiarAsistencia = async (asistenteId, asistio) => {
    if (guardandoAsistente) return;

    try {
      setGuardandoAsistente(true);
      setErrorAsistentes('');

      await asistenteService.actualizarAsistencia(
        id,
        asistenteId,
        asistio
      );

      await cargarAsistentes();
      await cargarEstadisticas();
    } catch (errorActual) {
      setErrorAsistentes(errorActual.message);
    } finally {
      setGuardandoAsistente(false);
    }
  };
  const asistentesFiltrados = asistentes.filter((asistente) => {
  const texto = busqueda.toLowerCase().trim();

      if (!texto) {
        return true;
      }

      if (tipoBusqueda === 'staff') {
        return (asistente.staff_nombre || '')
          .toLowerCase()
          .includes(texto);
      }

      const textoRut = texto.replace(/[.\s-]/g, '');
      const rutSinFormato = (asistente.rut || '').replace(/[.\s-]/g, '').toLowerCase();

      return (
        (asistente.nombre || '').toLowerCase().includes(texto) ||
        (asistente.rut || '').toLowerCase().includes(texto) ||
        (textoRut !== '' && rutSinFormato.includes(textoRut))
      );
});


  useEffect(() => {
    cargarEvento();
    cargarAsistentes();
    cargarStaff();
    cargarEstadisticas();
  }, [id]);

  return (
    <main className="min-h-screen bg-[#121216] px-4 py-6 text-zinc-100 sm:px-6 sm:py-10">
      <div className="mx-auto max-w-6xl">
        <header className="mb-8">
          <div className="flex items-center gap-3 sm:gap-5">
            <Link
              to="/inicio"
              className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap text-sm font-medium !text-[#B11226] transition-all duration-200 hover:-translate-x-1 hover:!text-[#8F0E20]"
            >
              <span className="text-lg">←</span>
              <span>Volver a eventos</span>
            </Link>

            {!cargando && !error && evento && (
              <>
                <div className="hidden h-9 w-1 shrink-0 rounded-full bg-gradient-to-b from-[#B11226] to-transparent sm:block" />

                <div className="min-w-0 flex-1">
                  <h1 className="text-2xl font-bold text-white sm:text-3xl">
                    Gestion de evento
                  </h1>

                  <p className="detalle-texto-completo mt-1 text-sm text-zinc-500">
                    {evento.nombre}
                  </p>
                </div>
              </>
            )}
          </div>

          <div className="mt-5 h-0.5 rounded-full bg-gradient-to-r from-[#B11226] via-[#D64A5A] to-transparent" />
        </header>

        {cargando && (
          <div className="flex flex-col items-center gap-3 py-16">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#B11226] border-t-transparent" />
            <p className="text-sm text-zinc-500">Cargando evento...</p>
          </div>
        )}

        {error && <p className="mensaje-error">{error}</p>}

        {!cargando && !error && evento && (
          <>
            <section className="mb-6 rounded-2xl border border-zinc-800 bg-zinc-900 p-6 sm:p-8">
              <span className="text-xs font-bold tracking-[0.15em] text-red-400">
                EVENTO
              </span>

              <h2 className="detalle-texto-completo mt-3 text-2xl font-bold text-white">
                {evento.nombre}
              </h2>

              <p className="detalle-texto-completo mt-3 text-zinc-400">
                {evento.descripcion || 'Sin descripcion'}
              </p>
            </section>

            <section className="mb-6 rounded-2xl border border-zinc-800 bg-zinc-900 p-6 sm:p-8">
              <div className="mb-6">
                <h2 className="text-xl font-bold text-white">
                  Estadisticas de asistencia
                </h2>

                <p className="mt-1 text-sm text-zinc-500">
                  Resumen de ingreso de los asistentes del evento.
                </p>
              </div>

              {cargandoEstadisticas && (
                <p className="text-sm text-zinc-500">
                  Cargando estadisticas...
                </p>
              )}

              {errorEstadisticas && (
                <p className="mensaje-error">{errorEstadisticas}</p>
              )}

              {!cargandoEstadisticas &&
                !errorEstadisticas &&
                estadisticas && (
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <article className="rounded-xl border border-zinc-800 bg-[#18181d] p-5">
                      <span className="text-sm text-zinc-500">
                        Total de asistentes
                      </span>
                      <strong className="mt-3 block text-3xl font-bold text-white">
                        {estadisticas.total}
                      </strong>
                    </article>

                    <article className="rounded-xl border border-zinc-800 bg-[#18181d] p-5">
                      <span className="text-sm text-zinc-500">
                        Presentes
                      </span>
                      <strong className="mt-3 block text-3xl font-bold text-emerald-400">
                        {estadisticas.asistieron}
                      </strong>
                    </article>

                    <article className="rounded-xl border border-zinc-800 bg-[#18181d] p-5">
                      <span className="text-sm text-zinc-500">
                        Ausentes
                      </span>
                      <strong className="mt-3 block text-3xl font-bold text-red-400">
                        {estadisticas.no_asistieron}
                      </strong>
                    </article>

                    <article className="rounded-xl border border-zinc-800 bg-[#18181d] p-5">
                      <span className="text-sm text-zinc-500">
                        Porcentaje de asistencia
                      </span>
                      <strong className="mt-3 block text-3xl font-bold text-white">
                        {estadisticas.porcentaje_asistencia}%
                      </strong>
                    </article>
                  </div>
                )}
            </section>

            <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6 sm:p-8">
              <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-xl font-bold text-white">
                    Asistentes
                  </h2>

                  <p className="mt-1 text-sm text-zinc-500">
                    Gestiona los asistentes registrados para este evento.
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setErrorAsistentes('');
                      setErrorModalAsistente('');
                      setMostrarModalAsistente(true);
                    }}
                    disabled={guardandoAsistente}
                    className="!m-0 inline-flex !w-auto items-center justify-center rounded-lg !bg-[#B11226] px-4 py-2.5 text-sm font-medium text-white transition hover:!bg-[#8F0E20] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    + Agregar asistente
                  </button>

                  {esAdmin && (
                    <button
                      type="button"
                      onClick={() => {
                        setErrorAsistentes('');
                        setMostrarModalImportacion(true);
                      }}
                      disabled={guardandoAsistente}
                      className="!m-0 inline-flex !w-auto items-center justify-center rounded-lg !bg-[#B11226] px-4 py-2.5 text-sm font-medium text-white transition hover:!bg-[#8F0E20] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      + Importar
                    </button>
                  )}
                </div>
              </div>
              <div className="mb-6 flex flex-col gap-3 sm:flex-row">
                <input
                  type="text"
                  value={busqueda}
                  onChange={(evento) => setBusqueda(evento.target.value)}
                  placeholder={
                    tipoBusqueda === 'staff'
                      ? 'Buscar por nombre del staff...'
                      : 'Buscar por nombre o RUT...'
                  }
                  className="!w-full !rounded-lg !border !border-zinc-700 !bg-zinc-950 !px-3 !py-2.5 !text-sm !text-white placeholder:!text-zinc-600 focus:!border-[#B11226] focus:outline-none"
                />

                <select
                  value={tipoBusqueda}
                  onChange={(evento) => setTipoBusqueda(evento.target.value)}
                  className="!w-full !rounded-lg !border !border-zinc-700 !bg-zinc-950 !px-3 !py-2.5 !text-sm !text-white focus:!border-[#B11226] focus:outline-none sm:!w-44"
                >
                  <option value="asistente">Asistente</option>
                  <option value="staff">Staff</option>
                </select>
              </div>
              {cargandoAsistentes && (
                <p className="text-sm text-zinc-500">
                  Cargando asistentes...
                </p>
              )}

              {errorAsistentes && (
                <p className="mensaje-error">{errorAsistentes}</p>
              )}

              {!cargandoAsistentes &&
                !errorAsistentes &&
                asistentes.length === 0 && (
                  <div className="rounded-xl border border-dashed border-zinc-700 py-12 text-center text-zinc-500">
                    No hay asistentes registrados para este evento.
                  </div>
                )}
      
              {!cargandoAsistentes &&
                !errorAsistentes &&
                asistentesFiltrados.length > 0 && (
                  <div className="space-y-3">
                    {asistentesFiltrados.map((asistente) => (
                      <div
                        key={asistente.id}
                        className="flex flex-col gap-3 sm:flex-row sm:items-center"
                      >
                        <article className="flex min-w-0 flex-1 flex-col gap-4 rounded-xl border border-zinc-800 bg-[#18181d] p-5 sm:flex-row sm:items-center sm:justify-between">
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-3">
                              <h3 className="detalle-texto-completo min-w-0 text-lg font-semibold text-white">
                                {asistente.nombre || 'Sin nombre registrado'}
                              </h3>

                              <span
                                className={`asistencia-indicador${asistente.asistio === true ? ' asistencia-indicador--presente' : ''}`}
                                tabIndex={0}
                                aria-describedby={`estado-asistencia-${asistente.id}`}
                              >
                                <span className="asistencia-indicador-luz" aria-hidden="true" />
                                <span
                                  id={`estado-asistencia-${asistente.id}`}
                                  className="asistencia-indicador-ayuda"
                                  role="tooltip"
                                >
                                  {asistente.asistio === true ? 'Presente' : 'Ausente'}
                                </span>
                              </span>
                            </div>

                            <p className="mt-1 text-sm text-zinc-500">
                              RUT: {asistente.rut || 'Sin RUT'}
                            </p>
                          </div>

                          <div className="flex min-w-0 flex-col items-start gap-3 sm:max-w-[40%] sm:items-end">
                            <span className="detalle-texto-completo max-w-full rounded-full bg-[#3f1d28] px-3 py-1.5 text-xs font-semibold text-red-300">
                              {asistente.staff_nombre || 'Sin staff asignado'}
                            </span>

                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() =>
                                  cambiarAsistencia(asistente.id, true)
                                }
                                disabled={guardandoAsistente || asistente.asistio === true}
                                title="Marcar presente"
                                aria-label="Marcar presente"
                                className="!m-0 inline-flex !h-10 !w-10 items-center justify-center rounded-md !bg-emerald-950 !p-0 !text-emerald-400 transition hover:!bg-emerald-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 disabled:cursor-not-allowed disabled:opacity-40"
                              >
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                  <path d="m5 12 4 4 10-10" />
                                </svg>
                              </button>

                              <button
                                type="button"
                                onClick={() =>
                                  cambiarAsistencia(asistente.id, false)
                                }
                                disabled={guardandoAsistente || asistente.asistio === false}
                                title="Marcar ausente"
                                aria-label="Marcar ausente"
                                className="!m-0 inline-flex !h-10 !w-10 items-center justify-center rounded-md !bg-zinc-800 !p-0 !text-zinc-300 transition hover:!bg-zinc-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 disabled:cursor-not-allowed disabled:opacity-40"
                              >
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
                                  <path d="m6 6 12 12M18 6 6 18" />
                                </svg>
                              </button>
                            </div>
                          </div>
                        </article>

                        <div className="flex shrink-0 flex-col gap-2 sm:w-28">
                          <button
                            type="button"
                            onClick={() => {
                              setErrorModalAsistente('');
                              setAsistenteEditando(asistente);
                            }}
                            disabled={guardandoAsistente}
                            className="!m-0 !w-full rounded-md !bg-zinc-800 px-3 py-2 text-sm font-medium text-zinc-200 transition hover:!bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            Actualizar
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setErrorModalAsistente('');
                              setAsistenteEliminando(asistente);
                            }}
                            disabled={guardandoAsistente}
                            className="!m-0 !w-full rounded-md !bg-[#5a1823] px-3 py-2 text-sm font-medium text-red-100 transition hover:!bg-[#7d1c2b] disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            Eliminar
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

              {(mostrarModalAsistente || asistenteEditando) && (
                <CrearAsistenteModal
                  key={asistenteEditando?.id ?? 'nuevo'}
                  staff={staff}
                  asistente={asistenteEditando}
                  alCerrar={() => {
                    setMostrarModalAsistente(false);
                    setAsistenteEditando(null);
                    setErrorModalAsistente('');
                  }}
                  alGuardar={asistenteEditando ? actualizarAsistente : crearAsistente}
                  guardando={guardandoAsistente}
                  error={errorModalAsistente}
                />
              )}

              {mostrarModalImportacion && (
                <ImportarAsistentesModal
                  staff={staff}
                  alCerrar={() => setMostrarModalImportacion(false)}
                  alImportar={importarAsistentes}
                  guardando={guardandoAsistente}
                />
              )}

              {asistenteEliminando && (
                <EliminarAsistenteModal
                  asistente={asistenteEliminando}
                  alCerrar={() => {
                    setAsistenteEliminando(null);
                    setErrorModalAsistente('');
                  }}
                  alEliminar={eliminarAsistente}
                  guardando={guardandoAsistente}
                  error={errorModalAsistente}
                />
              )}
            </section>
          </>
        )}
      </div>
    </main>
  );
}

export default DetalleEvento;
