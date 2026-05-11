<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <title>Agregar ejercicio</title>
    <script>
        window.__LIFTER_AUTH = {{ auth()->check() ? 'true' : 'false' }};
        window.__LIFTER_UNITS = {
            unidad_peso: "{{ optional(auth()->user())->unidad_peso ?? session('unidad_peso', 'kg') }}",
            unidad_distancia: "{{ optional(auth()->user())->unidad_distancia ?? session('unidad_distancia', 'km') }}",
            unidad_medida: "{{ optional(auth()->user())->unidad_medida ?? session('unidad_medida', 'cm') }}",
        };
    </script>

    @viteReactRefresh
    @vite('resources/js/entreno-agregar-ejercicio.jsx')

    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/css/bootstrap.min.css" rel="stylesheet">
    <link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.10.5/font/bootstrap-icons.css" rel="stylesheet">
</head>
<body class="bg-black text-white">
    <div id="entreno-agregar-ejercicio-app"></div>
</body>
</html>
