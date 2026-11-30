import React, { useState } from 'react';
import CampoContrasena from './CampoContrasena.jsx';

function RestablecerContrasenaModal({ usuario, alCerrar, alRestablecer, guardando }) {
  const [contrasenaTemporal, setContrasenaTemporal] = useState('');

  const enviarFormulario = async (evento) => {
    evento.preventDefault();
    await alRestablecer(contrasenaTemporal);
  };

  return (
    <div className="modal-fondo" onClick={alCerrar}>
      <form
        className="modal-contenido"
        onSubmit={enviarFormulario}
        onClick={(evento) => evento.stopPropagation()}
      >
        <div className="modal-encabezado">
          <h2>Restablecer contrasena</h2>
          <button className="modal-cerrar" type="button" onClick={alCerrar}>×</button>
        </div>

        <p className="modal-mensaje">
          Define una nueva contrasena temporal para {usuario.nombre}. Debera cambiarla al iniciar sesion.
        </p>

        <div className="modal-grupo">
          <label htmlFor="restablecerClave">Nueva contrasena temporal</label>
          <CampoContrasena
            id="restablecerClave"
            minLength="8"
            value={contrasenaTemporal}
            onChange={(evento) => setContrasenaTemporal(evento.target.value)}
            placeholder="Minimo 8 caracteres"
            required
            autoFocus
          />
        </div>

        <div className="modal-botones">
          <button className="modal-cancelar" type="button" onClick={alCerrar} disabled={guardando}>
            Cancelar
          </button>
          <button className="modal-guardar" type="submit" disabled={guardando}>
            {guardando ? 'Restableciendo...' : 'Restablecer'}
          </button>
        </div>
      </form>
    </div>
  );
}

export default RestablecerContrasenaModal;
