<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Entreno demo</title>
    <script>
        window.__LIFTER_AUTH = false;
        window.__LIFTER_UNITS = {
            unidad_peso: "{{ session('unidad_peso', 'kg') }}",
            unidad_distancia: "{{ session('unidad_distancia', 'km') }}",
            unidad_medida: "{{ session('unidad_medida', 'cm') }}",
        };
    </script>

    @viteReactRefresh
    @vite('resources/js/entreno-demo.jsx')

    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/css/bootstrap.min.css" rel="stylesheet">
</head>
<body class="bg-black text-white">
    <div id="entreno-demo-app"></div>
</body>
</html>
