import React from 'react';
import ReactDOM from 'react-dom/client';
import RutinaAgregarEjercicioApp from './components/componentsLifter/RutinaAgregarEjercicioApp.jsx';

ReactDOM.createRoot(
    document.getElementById('rutina-agregar-ejercicio-app'),
).render(
    <React.StrictMode>
        <RutinaAgregarEjercicioApp />
    </React.StrictMode>,
);
