import React, { useState } from 'react';

function EditarUsuarioModal({ usuario, esPropioUsuario, alCerrar, alEditar, guardando }) {
  const [nombre, setNombre] = useState(usuario.nombre);
  const [correo, setCorreo] = useState(usuario.correo);
  const [rol, setRol] = useState(usuario.rol);

  const enviarFormulario = async (evento) => {
    evento.preventDefault();
    await alEditar({ nombre, correo, rol });
  };

  return (
    <div className="modal-fondo" onClick={alCerrar}>
      <form
        className="modal-contenido"
        onSubmit={enviarFormulario}
        onClick={(evento) => evento.stopPropagation()}
      >
        <div className="modal-encabezado">
          <h2>Editar cuenta</h2>
          <button className="modal-cerrar" type="button" onClick={alCerrar}>×</button>
        </div>

        <div className="modal-grupo">
          <label htmlFor="editarUsuarioNombre">Nombre completo</label>
          <input
            id="editarUsuarioNombre"
            value={nombre}
            onChange={(evento) => setNombre(evento.target.value)}
            required
            autoFocus
          />
        </div>

        <div className="modal-grupo">
          <label htmlFor="editarUsuarioCorreo">Correo electronico</label>
          <input
            id="editarUsuarioCorreo"
            type="email"
            value={correo}
            onChange={(evento) => setCorreo(evento.target.value)}
            required
          />
        </div>

        <div className="modal-grupo">
          <label htmlFor="editarUsuarioRol">Rol</label>
          <select
            id="editarUsuarioRol"
            value={rol}
            onChange={(evento) => setRol(evento.target.value)}
            disabled={esPropioUsuario}
          >
            <option value="staff">Staff</option>
            <option value="admin">Administrador</option>
          </select>
          {esPropioUsuario && (
            <small className="text-zinc-500">No puedes cambiar tu propio rol.</small>
          )}
        </div>

        <div className="modal-botones">
          <button className="modal-cancelar" type="button" onClick={alCerrar} disabled={guardando}>
            Cancelar
          </button>
          <button className="modal-guardar" type="submit" disabled={guardando}>
            {guardando ? 'Guardando...' : 'Guardar cambios'}
          </button>
        </div>
      </form>
    </div>
  );
}

export default EditarUsuarioModal;
