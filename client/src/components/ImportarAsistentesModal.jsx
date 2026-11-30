import React, { useEffect, useRef, useState } from 'react';

const normalizarBusqueda = (texto) => texto
  .normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '')
  .toLowerCase()
  .trim();

function ImportarAsistentesModal({ staff, alCerrar, alImportar, guardando }) {
  const [busquedaStaff, setBusquedaStaff] = useState('');
  const [staffId, setStaffId] = useState('');
  const [selectorAbierto, setSelectorAbierto] = useState(false);
  const [indiceActivo, setIndiceActivo] = useState(0);
  const [texto, setTexto] = useState('');
  const [error, setError] = useState('');
  const [errores, setErrores] = useState([]);
  const selectorRef = useRef(null);
  const botonStaffRef = useRef(null);
  const buscadorStaffRef = useRef(null);
  const opcionActivaRef = useRef(null);

  const staffSeleccionado = staff.find((integrante) => String(integrante.id) === staffId);
  const staffFiltrados = staff.filter((integrante) =>
    normalizarBusqueda(integrante.nombre).includes(normalizarBusqueda(busquedaStaff))
  );

  useEffect(() => {
    if (!selectorAbierto) return;

    buscadorStaffRef.current?.focus();

    const cerrarAlPresionarFuera = (evento) => {
      if (!selectorRef.current?.contains(evento.target)) {
        setSelectorAbierto(false);
      }
    };

    document.addEventListener('pointerdown', cerrarAlPresionarFuera);
    return () => document.removeEventListener('pointerdown', cerrarAlPresionarFuera);
  }, [selectorAbierto]);

  useEffect(() => {
    if (selectorAbierto) {
      opcionActivaRef.current?.scrollIntoView({ block: 'nearest' });
    }
  }, [selectorAbierto, indiceActivo, busquedaStaff]);

  const abrirSelector = () => {
    if (guardando) return;
    setBusquedaStaff('');
    setIndiceActivo(0);
    setSelectorAbierto(true);
  };

  const seleccionarStaff = (integrante) => {
    if (guardando) return;
    setStaffId(String(integrante.id));
    setSelectorAbierto(false);
    botonStaffRef.current?.focus();
  };

  const manejarTecladoStaff = (evento) => {
    if (evento.key === 'Escape') {
      evento.preventDefault();
      evento.stopPropagation();
      setSelectorAbierto(false);
      botonStaffRef.current?.focus();
    } else if (evento.key === 'Enter') {
      // Enter elige una opcion, pero nunca envia la importacion desde el buscador.
      evento.preventDefault();
      if (staffFiltrados[indiceActivo]) seleccionarStaff(staffFiltrados[indiceActivo]);
    } else if (evento.key === 'ArrowDown' || evento.key === 'ArrowUp') {
      evento.preventDefault();
      if (staffFiltrados.length === 0) return;
      const paso = evento.key === 'ArrowDown' ? 1 : -1;
      setIndiceActivo((indice) => (indice + paso + staffFiltrados.length) % staffFiltrados.length);
    }
  };

  const cerrarModal = () => {
    if (!guardando) alCerrar();
  };

  const enviarFormulario = async (evento) => {
    evento.preventDefault();
    if (guardando) return;

    setError('');
    setErrores([]);

    if (!staffSeleccionado) {
      setError('Selecciona un staff responsable, por favor.');
      abrirSelector();
      return;
    }

    if (!texto.trim()) {
      setError('Pega una lista de asistentes, por favor.');
      return;
    }

    try {
      // Se conserva el texto original para no alterar los numeros de linea.
      await alImportar({ texto, staff_id: Number(staffId) });
    } catch (errorActual) {
      setError(errorActual.message);
      setErrores(errorActual.errores || []);
    }
  };

  return (
    <div className="modal-fondo" onClick={cerrarModal}>
      <form
        className="modal-contenido !w-full !max-w-2xl max-h-[90vh] overflow-y-auto"
        onSubmit={enviarFormulario}
        onClick={(evento) => evento.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="titulo-importar-asistentes"
      >
        <div className="modal-encabezado">
          <h2 id="titulo-importar-asistentes">Importar lista de asistentes</h2>
        </div>

        <div className="modal-grupo">
          <label id="etiqueta-staff-importacion" htmlFor="staffImportacion">
            Staff responsable de toda la lista
          </label>
          <div
            className="relative"
            ref={selectorRef}
            onBlur={(evento) => {
              if (!evento.currentTarget.contains(evento.relatedTarget)) {
                setSelectorAbierto(false);
              }
            }}
          >
            <button
              id="staffImportacion"
              ref={botonStaffRef}
              type="button"
              className="!m-0 flex !w-full items-center justify-between gap-3 !rounded-lg !border !border-gray-600 !bg-gray-800 !px-3 !py-[11px] text-left !font-normal !text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 disabled:cursor-not-allowed disabled:opacity-50"
              aria-haspopup="dialog"
              aria-expanded={selectorAbierto}
              aria-controls={selectorAbierto ? 'desplegable-staff-importacion' : undefined}
              onClick={() => selectorAbierto ? setSelectorAbierto(false) : abrirSelector()}
              onKeyDown={(evento) => {
                if (evento.key === 'ArrowDown' || evento.key === 'ArrowUp') {
                  evento.preventDefault();
                  abrirSelector();
                }
              }}
              disabled={guardando}
              autoFocus
            >
              <span className="min-w-0 break-words">
                {staffSeleccionado?.nombre || 'Selecciona un staff'}
              </span>
              <svg className={`h-4 w-4 shrink-0 transition-transform${selectorAbierto ? ' rotate-180' : ''}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="m6 9 6 6 6-6" />
              </svg>
            </button>

            {selectorAbierto && (
              <div
                id="desplegable-staff-importacion"
                role="dialog"
                aria-labelledby="etiqueta-staff-importacion"
                className="absolute top-full right-0 left-0 z-20 mt-1 overflow-hidden rounded-lg border border-gray-600 bg-gray-800 shadow-xl"
              >
                <div className="border-b border-gray-600 p-2">
                  <input
                    ref={buscadorStaffRef}
                    type="text"
                    role="combobox"
                    aria-label="Buscar staff"
                    aria-expanded="true"
                    aria-autocomplete="list"
                    aria-controls="opciones-staff-importacion"
                    aria-activedescendant={staffFiltrados[indiceActivo] ? `opcion-staff-${staffFiltrados[indiceActivo].id}` : undefined}
                    value={busquedaStaff}
                    onChange={(evento) => {
                      setBusquedaStaff(evento.target.value);
                      setIndiceActivo(0);
                    }}
                    onKeyDown={manejarTecladoStaff}
                    placeholder="Buscar staff..."
                    autoComplete="off"
                    disabled={guardando}
                    className="!m-0 !text-sm"
                  />
                </div>

                <ul
                  id="opciones-staff-importacion"
                  role="listbox"
                  aria-label="Staff disponibles"
                  className="!m-0 max-h-40 list-none overflow-y-auto !p-1"
                >
                  {staffFiltrados.map((integrante, indice) => (
                    <li
                      key={integrante.id}
                      id={`opcion-staff-${integrante.id}`}
                      ref={indice === indiceActivo ? opcionActivaRef : null}
                      role="option"
                      aria-selected={String(integrante.id) === staffId}
                      className={`flex cursor-pointer items-center justify-between gap-2 rounded-md px-3 py-2 text-sm text-white ${indice === indiceActivo ? 'bg-gray-700' : ''}`}
                      onMouseDown={(evento) => evento.preventDefault()}
                      onMouseEnter={() => setIndiceActivo(indice)}
                      onClick={() => seleccionarStaff(integrante)}
                    >
                      <span className="min-w-0 break-words">{integrante.nombre}</span>
                      {String(integrante.id) === staffId && (
                        <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                          <path d="m5 12 4 4 10-10" />
                        </svg>
                      )}
                    </li>
                  ))}
                </ul>

                {staffFiltrados.length === 0 && (
                  <p className="px-3 py-3 text-sm text-zinc-400" role="status">
                    {staff.length === 0 ? 'No hay staff disponible.' : 'No se encontraron coincidencias con esa busqueda.'}
                  </p>
                )}
              </div>
            )}
          </div>
          {staffSeleccionado && (
            <p className="mt-2 break-words text-sm text-zinc-400">
              Todos los asistentes de esta lista quedaran asociados a {staffSeleccionado.nombre}.
            </p>
          )}
        </div>

        <div className="modal-grupo">
          <label htmlFor="listaMasivaAsistentes">Lista de asistentes</label>
          <p id="ayuda-lista-masiva" className="mb-3 text-sm text-zinc-400">
            Una persona por linea. RUT obligatorio y nombre opcional. El RUT puede ir
            antes o despues del nombre, con o sin puntos y guion.
          </p>
          <textarea
            id="listaMasivaAsistentes"
            value={texto}
            onChange={(evento) => setTexto(evento.target.value)}
            placeholder={'Maria Perez 12.345.678-9\n19876543-k Juan Soto\n234567890'}
            rows={8}
            disabled={guardando}
            aria-describedby="ayuda-lista-masiva"
            spellCheck={false}
            required
          />
        </div>

        {error && (
          <div className="mensaje-error" role="alert">
            <p>{error}</p>
            {errores.length > 0 && (
              <ul className="mt-2 list-disc space-y-1 pl-5">
                {errores.map((detalle) => (
                  <li key={detalle.linea}>{detalle.mensaje}</li>
                ))}
              </ul>
            )}
          </div>
        )}

        <div className="modal-botones">
          <button
            className="modal-cancelar"
            type="button"
            onClick={cerrarModal}
            disabled={guardando}
          >
            Cancelar
          </button>
          <button className="modal-guardar" type="submit" disabled={guardando}>
            {guardando ? 'Importando...' : 'Importar'}
          </button>
        </div>
      </form>
    </div>
  );
}

export default ImportarAsistentesModal;
