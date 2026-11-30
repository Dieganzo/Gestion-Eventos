import React, { useState } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import Login from './pages/Login.jsx';
import Inicio from './pages/Inicio.jsx';
import DetalleEvento from './pages/DetalleEvento.jsx';
import CambiarContrasena from './pages/CambiarContrasena.jsx';
import GestionUsuarios from './pages/GestionUsuarios.jsx';



const obtenerSesion = () => {
  const sesionGuardada = localStorage.getItem('sesion');
  return sesionGuardada ? JSON.parse(sesionGuardada) : null;
};


function RutaProtegida({ children }) {
  const sesion = obtenerSesion();

  if (!sesion) {
    return <Navigate to="/" replace />;
  }

  if (sesion.usuario?.debe_cambiar_contrasena) {
    return <Navigate to="/cambiar-contrasena" replace />;
  }

  return children;
}

function RutaCambioContrasena({ children }) {
  const sesion = obtenerSesion();

  if (!sesion) {
    return <Navigate to="/" replace />;
  }

  return sesion.usuario?.debe_cambiar_contrasena
    ? children
    : <Navigate to="/inicio" replace />;
}

function RutaAdmin({ children }) {
  const sesion = obtenerSesion();

  if (sesion?.usuario?.rol !== 'admin') {
    return <Navigate to="/inicio" replace />;
  }

  return children;
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<Login />} />
      <Route
        path="/cambiar-contrasena"
        element={<RutaCambioContrasena><CambiarContrasena /></RutaCambioContrasena>}
      />
      <Route path="/inicio" element={<RutaProtegida><Inicio /></RutaProtegida>} />
      <Route
        path="/usuarios"
        element={<RutaProtegida><RutaAdmin><GestionUsuarios /></RutaAdmin></RutaProtegida>}
      />
      <Route
        path="/eventos/:id"
        element={
          <RutaProtegida>
            <DetalleEvento />
          </RutaProtegida>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
