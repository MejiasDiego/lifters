import { wayfinder } from '@laravel/vite-plugin-wayfinder';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import laravel from 'laravel-vite-plugin';
import { defineConfig } from 'vite';

export default defineConfig({
    plugins: [
        laravel({
            input: [
                'resources/css/app.css',
                'resources/js/app.tsx',
                'resources/js/entrenamiento.jsx',
                'resources/js/calendario.jsx',
                'resources/js/crearrutina.jsx',
                'resources/js/agregar-ejercicio.jsx',
                'resources/js/elegirnuevoejercicio.jsx',
                'resources/js/ver-rutina.jsx',
                'resources/js/rutina-agregar-ejercicio.jsx',
                'resources/js/entreno.jsx',
                'resources/js/entreno-agregar-ejercicio.jsx',
                'resources/js/entreno-demo.jsx',
                'resources/js/entreno-resumen.jsx',
                'resources/js/explorar-rutinas.jsx',
                'resources/js/detalle-ejercicio.jsx',
                'resources/js/seleccionarUnidades.jsx',
                'resources/js/perfil.jsx',
            ],
            ssr: 'resources/js/ssr.tsx',
            refresh: true,
        }),
        react({
            babel: {
                plugins: ['babel-plugin-react-compiler'],
            },
        }),
        tailwindcss(),
        wayfinder({
            formVariants: true,
        }),
    ],
    esbuild: {
        jsx: 'automatic',
    },
});
