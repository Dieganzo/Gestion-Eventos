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

function CrearAsistenteModal({ staff, alCerrar, alCrear, guardando, error }) {
  const [nombre, setNombre] = useState('');
  const [rut, setRut] = useState('');
  const [staffId, setStaffId] = useState('');

  const enviarFormulario = async (e) => {
    e.preventDefault();

    await alCrear({
      nombre,
      rut,
      staff_id: Number(staffId)
    });
  };

  return (
    <div className="modal-fondo" onClick={alCerrar}>
      <form
        className="modal-contenido"
        onSubmit={enviarFormulario}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-encabezado">
          <h2>Agregar asistente</h2>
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
            onClick={alCerrar}
            disabled={guardando}
          >
            Cancelar
          </button>

          <button
            className="modal-guardar"
            type="submit"
            disabled={guardando}
          >
            {guardando ? 'Agregando...' : 'Agregar'}
          </button>
        </div>
      </form>
    </div>
  );
}

export default CrearAsistenteModal;
