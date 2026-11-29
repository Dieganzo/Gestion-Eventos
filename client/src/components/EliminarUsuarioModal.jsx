import React from 'react';

function EliminarUsuarioModal({ usuario, alCerrar, alEliminar, guardando }) {
  return (
    <div className="modal-fondo" onClick={alCerrar}>
      <div className="modal-contenido" onClick={(evento) => evento.stopPropagation()}>
        <div className="modal-encabezado">
          <h2>Eliminar cuenta</h2>
          <button className="modal-cerrar" type="button" onClick={alCerrar}>×</button>
        </div>

        <p className="modal-mensaje">
          Eliminaras la cuenta de <strong>{usuario.nombre}</strong>. Esta accion no se puede deshacer.
        </p>
        {usuario.staff_id && (
          <p className="modal-advertencia">
            La eliminacion se bloquea si este staff tiene asistentes asociados.
          </p>
        )}

        <div className="modal-botones">
          <button className="modal-cancelar" type="button" onClick={alCerrar} disabled={guardando}>
            Cancelar
          </button>
          <button className="modal-eliminar" type="button" onClick={alEliminar} disabled={guardando}>
            {guardando ? 'Eliminando...' : 'Eliminar cuenta'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default EliminarUsuarioModal;
