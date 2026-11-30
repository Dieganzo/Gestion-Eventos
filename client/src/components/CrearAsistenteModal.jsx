import React, { useState } from 'react';

const formatearRut = (valor) => {
  const limpio = valor
    .replace(/[^0-9kK]/g, '')
    .toUpperCase()
    .replace(/K(?=.)/g, '')
    .slice(0, 9);

  if (limpio.length < 2) return limpio;

  const cuerpo = limpio.slice(0, -1);
  const digito = limpio.slice(-1);
  const cuerpoConPuntos = cuerpo.replace(/\B(?=(\d{3})+(?!\d))/g, '.');

  return `${cuerpoConPuntos}-${digito}`;
};

function CrearAsistenteModal({ staff, asistente = null, alCerrar, alGuardar, guardando, error }) {
  const esEdicion = asistente !== null;
  const [nombre, setNombre] = useState(asistente?.nombre || '');
  const [rut, setRut] = useState(asistente?.rut ? formatearRut(asistente.rut) : '');
  const [staffId, setStaffId] = useState(String(asistente?.staff_id ?? ''));

  const cerrarModal = () => {
    if (!guardando) alCerrar();
  };

  const enviarFormulario = async (e) => {
    e.preventDefault();

    if (guardando) return;

    await alGuardar({
      nombre,
      rut,
      staff_id: Number(staffId)
    });
  };

  return (
    <div className="modal-fondo" onClick={cerrarModal}>
      <form
        className="modal-contenido"
        onSubmit={enviarFormulario}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="titulo-modal-asistente"
      >
        <div className="modal-encabezado">
          <h2 id="titulo-modal-asistente">{esEdicion ? 'Actualizar asistente' : 'Agregar asistente'}</h2>
        </div>

        <div className="modal-grupo">
          <label htmlFor="nombreAsistente">Nombre completo (opcional)</label>
          <input
            id="nombreAsistente"
            type="text"
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            placeholder="Ej: Pedro González"
            maxLength={255}
            disabled={guardando}
          />
        </div>

        <div className="modal-grupo">
          <label htmlFor="rutAsistente">RUT (obligatorio)</label>
          <input
            id="rutAsistente"
            type="text"
            value={rut}
            onChange={(e) => setRut(formatearRut(e.target.value))}
            placeholder="Ej: 12.345.678-5"
            maxLength={20}
            disabled={guardando}
            autoFocus
            required
          />
        </div>

        <div className="modal-grupo">
          <label htmlFor="staffAsistente">Staff responsable</label>
          <select
            id="staffAsistente"
            value={staffId}
            onChange={(e) => setStaffId(e.target.value)}
            disabled={guardando}
            required
          >
            <option value="">Selecciona un staff</option>

            {staff.map((integrante) => (
              <option key={integrante.id} value={integrante.id}>
                {integrante.nombre}
              </option>
            ))}
          </select>
        </div>

        {error && <p className="mensaje-error" role="alert">{error}</p>}

        <div className="modal-botones">
          <button
            className="modal-cancelar"
            type="button"
            onClick={cerrarModal}
            disabled={guardando}
          >
            Cancelar
          </button>

          <button
            className="modal-guardar"
            type="submit"
            disabled={guardando}
          >
            {esEdicion
              ? (guardando ? 'Guardando...' : 'Guardar cambios')
              : (guardando ? 'Agregando...' : 'Agregar')}
          </button>
        </div>
      </form>
    </div>
  );
}

export default CrearAsistenteModal;
