import React from 'react';
import ReactDOM from 'react-dom/client';
import EntrenoAgregarEjercicioApp from './components/componentsLifter/EntrenoAgregarEjercicioApp.jsx';

ReactDOM.createRoot(
    document.getElementById('entreno-agregar-ejercicio-app'),
).render(
    <React.StrictMode>
        <EntrenoAgregarEjercicioApp />
    </React.StrictMode>,
);
