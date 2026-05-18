<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <title>Agregar Ejercicio a Rutina</title>
    <script>
        window.__LIFTER_AUTH = @json(auth()->check());
    </script>

    @viteReactRefresh
    @vite('resources/js/rutina-agregar-ejercicio.jsx')

    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/css/bootstrap.min.css" rel="stylesheet">
    <link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.10.5/font/bootstrap-icons.css" rel="stylesheet">
</head>
<body class="bg-black text-white">
    <div id="rutina-agregar-ejercicio-app"></div>
</body>
</html>
