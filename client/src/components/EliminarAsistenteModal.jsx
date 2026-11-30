import React from 'react';

function EliminarAsistenteModal({ asistente, alCerrar, alEliminar, guardando, error }) {
  const cerrarModal = () => {
    if (!guardando) alCerrar();
  };

  return (
    <div className="modal-fondo" onClick={cerrarModal}>
      <div
        className="modal-contenido"
        onClick={(evento) => evento.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="titulo-eliminar-asistente"
      >
        <div className="modal-encabezado">
          <h2 id="titulo-eliminar-asistente">Eliminar asistente</h2>
        </div>

        <p className="modal-mensaje detalle-texto-completo">
          Seguro que deseas eliminar a{' '}
          <strong>{asistente.nombre || 'Sin nombre registrado'}</strong>?
        </p>
        <p className="modal-mensaje detalle-texto-completo">RUT: {asistente.rut}</p>
        <p className="modal-advertencia">
          Se eliminara su registro de este evento. Esta accion no se puede deshacer.
        </p>

        {error && <p className="mensaje-error" role="alert">{error}</p>}

        <div className="modal-botones">
          <button
            className="modal-cancelar"
            type="button"
            onClick={cerrarModal}
            disabled={guardando}
            autoFocus
          >
            Cancelar
          </button>
          <button
            className="modal-eliminar"
            type="button"
            onClick={alEliminar}
            disabled={guardando}
          >
            {guardando ? 'Eliminando...' : 'Si, eliminar'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default EliminarAsistenteModal;
