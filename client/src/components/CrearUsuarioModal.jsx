import React, { useState } from 'react';
import CampoContrasena from './CampoContrasena.jsx';

function CrearUsuarioModal({ alCerrar, alCrear, guardando }) {
  const [nombre, setNombre] = useState('');
  const [correo, setCorreo] = useState('');
  const [rol, setRol] = useState('staff');
  const [contrasenaTemporal, setContrasenaTemporal] = useState('');

  const enviarFormulario = async (evento) => {
    evento.preventDefault();
    await alCrear({ nombre, correo, rol, contrasenaTemporal });
  };

  return (
    <div className="modal-fondo" onClick={alCerrar}>
      <form
        className="modal-contenido"
        onSubmit={enviarFormulario}
        onClick={(evento) => evento.stopPropagation()}
      >
        <div className="modal-encabezado">
          <h2>Crear cuenta</h2>
          <button className="modal-cerrar" type="button" onClick={alCerrar}>×</button>
        </div>

        <p className="modal-mensaje">
          La persona debera cambiar esta contrasena al iniciar sesion.
        </p>

        <div className="modal-grupo">
          <label htmlFor="usuarioNombre">Nombre completo</label>
          <input
            id="usuarioNombre"
            value={nombre}
            onChange={(evento) => setNombre(evento.target.value)}
            required
            autoFocus
          />
        </div>

        <div className="modal-grupo">
          <label htmlFor="usuarioCorreo">Correo electronico</label>
          <input
            id="usuarioCorreo"
            type="email"
            value={correo}
            onChange={(evento) => setCorreo(evento.target.value)}
            required
          />
        </div>

        <div className="modal-grupo">
          <label htmlFor="usuarioRol">Rol</label>
          <select
            id="usuarioRol"
            value={rol}
            onChange={(evento) => setRol(evento.target.value)}
          >
            <option value="staff">Staff</option>
            <option value="admin">Administrador</option>
          </select>
        </div>

        <div className="modal-grupo">
          <label htmlFor="usuarioClaveTemporal">Contrasena temporal</label>
          <CampoContrasena
            id="usuarioClaveTemporal"
            minLength="8"
            value={contrasenaTemporal}
            onChange={(evento) => setContrasenaTemporal(evento.target.value)}
            placeholder="Minimo 8 caracteres"
            required
          />
        </div>

        <div className="modal-botones">
          <button className="modal-cancelar" type="button" onClick={alCerrar} disabled={guardando}>
            Cancelar
          </button>
          <button className="modal-guardar" type="submit" disabled={guardando}>
            {guardando ? 'Creando...' : 'Crear cuenta'}
          </button>
        </div>
      </form>
    </div>
  );
}

export default CrearUsuarioModal;
