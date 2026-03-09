<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Entrenamiento</title>
    @viteReactRefresh
    @vite('resources/js/entrenamiento.jsx')
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/css/bootstrap.min.css" rel="stylesheet">
</head>
<body class="bg-light">
    <div id="entrenamiento-app"></div>
</body>
<script>
    const unidades = localStorage.getItem('unidades');

    if (unidades) {
        fetch('/api/user/unidades', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-CSRF-TOKEN': '{{ csrf_token() }}'
            },
            body: unidades
        }).then(() => {
            localStorage.removeItem('unidades');
            window.location.href = '/entrenamiento';
        });
    }
</script>

</html>
