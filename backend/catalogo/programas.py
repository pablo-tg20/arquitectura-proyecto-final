"""Cuánto usa cada tipo de aplicación en un equipo de referencia (módulo Aplicaciones).

Los valores son lecturas típicas de un monitor de recursos durante una sesión normal de uso
en el equipo de referencia; sirven para comparar, no son mediciones exactas.
"""

EQUIPO_REFERENCIA = {
    "cpu": "Ryzen 5 7600 (6 núcleos)",
    "ram": "16 GB DDR5",
    "gpu": "RTX 4060 (8 GB)",
    "disco": "SSD NVMe (≈5 000 MB/s)",
    "red": "Internet de 1 Gb/s",
}

# Recurso: nombre, unidad y capacidad total del equipo de referencia
RECURSOS = {
    "cpu": {"nombre": "Procesador", "unidad": "%", "capacidad": 100},
    "ram": {"nombre": "Memoria RAM", "unidad": "GB", "capacidad": 16},
    "gpu": {"nombre": "Gráficos", "unidad": "%", "capacidad": 100},
    "disco": {"nombre": "Almacenamiento", "unidad": "MB/s", "capacidad": 5000},
    "red": {"nombre": "Red", "unidad": "Mb/s", "capacidad": 1000},
}

PROGRAMAS = [
    {
        "id": "videojuegos", "nombre": "Videojuegos", "ejemplo": "Fortnite a 1080p",
        "uso": {"cpu": 55, "ram": 10, "gpu": 97, "disco": 300, "red": 20},
        "por_que": {
            "cpu": "Calcula la física, los personajes y prepara cada cuadro.",
            "ram": "Mantiene cargado el mapa, los modelos y el audio.",
            "gpu": "Dibuja cada cuadro con luces y sombras, decenas de veces por segundo.",
            "disco": "Lee texturas al cargar zonas nuevas del mapa.",
            "red": "Manda tu posición y recibe la de los demás jugadores.",
        },
        "minimo": {"cpu": "4 núcleos", "ram": "8 GB", "gpu": "GPU dedicada de 4 GB", "disco": "SSD SATA", "red": "10 Mb/s estables"},
        "recomendado": {"cpu": "6–8 núcleos rápidos", "ram": "16–32 GB", "gpu": "GPU de 8–12 GB", "disco": "SSD NVMe", "red": "Cable Ethernet"},
    },
    {
        "id": "video", "nombre": "Edición de video", "ejemplo": "Exportar un video 4K",
        "uso": {"cpu": 92, "ram": 14, "gpu": 70, "disco": 900, "red": 5},
        "por_que": {
            "cpu": "Codifica cada cuadro del video al exportar.",
            "ram": "Guarda los clips de la línea de tiempo y los efectos.",
            "gpu": "Acelera efectos, corrección de color y codificación.",
            "disco": "Lee clips enormes y escribe el archivo final al mismo tiempo.",
            "red": "Casi no la usa, salvo para subir el resultado.",
        },
        "minimo": {"cpu": "6 núcleos", "ram": "16 GB", "gpu": "GPU de 6 GB", "disco": "SSD NVMe 1 TB", "red": "Cualquiera"},
        "recomendado": {"cpu": "12–16 núcleos", "ram": "32–64 GB", "gpu": "GPU de 12 GB o más", "disco": "2 SSD NVMe (proyecto y caché)", "red": "Cable para subir rápido"},
    },
    {
        "id": "oficina", "nombre": "Ofimática", "ejemplo": "Word, Excel y correo",
        "uso": {"cpu": 8, "ram": 4, "gpu": 3, "disco": 15, "red": 5},
        "por_que": {
            "cpu": "Solo procesa texto y fórmulas sencillas.",
            "ram": "Unos cuantos documentos abiertos ocupan poco.",
            "gpu": "Los gráficos integrados sobran.",
            "disco": "Los documentos pesan kilobytes.",
            "red": "Correo y documentos en la nube, poco tráfico.",
        },
        "minimo": {"cpu": "2 núcleos", "ram": "4 GB", "gpu": "Integrada", "disco": "SSD 128 GB", "red": "5 Mb/s"},
        "recomendado": {"cpu": "4 núcleos", "ram": "8–16 GB", "gpu": "Integrada", "disco": "SSD 256–512 GB", "red": "Wi-Fi 6"},
    },
    {
        "id": "base_datos", "nombre": "Base de datos", "ejemplo": "Servidor MySQL con muchas consultas",
        "uso": {"cpu": 65, "ram": 13, "gpu": 0, "disco": 2500, "red": 200},
        "por_que": {
            "cpu": "Resuelve muchas consultas de distintos usuarios a la vez.",
            "ram": "Entre más tablas quepan en RAM, menos tiene que leer del disco.",
            "gpu": "No la usa.",
            "disco": "Lee y escribe registros sin parar; importan las operaciones por segundo.",
            "red": "Responde a todos los usuarios conectados.",
        },
        "minimo": {"cpu": "4 núcleos", "ram": "16 GB", "gpu": "No necesaria", "disco": "SSD NVMe", "red": "1 Gb/s"},
        "recomendado": {"cpu": "16 núcleos o más", "ram": "64–256 GB ECC", "gpu": "No necesaria", "disco": "NVMe en RAID 10", "red": "10 Gb/s"},
    },
    {
        "id": "simulacion", "nombre": "Simulación científica", "ejemplo": "Modelo de colas o de fluidos",
        "uso": {"cpu": 100, "ram": 12, "gpu": 45, "disco": 60, "red": 2},
        "por_que": {
            "cpu": "Hace millones de cálculos y aprovecha todos los núcleos.",
            "ram": "Los modelos grandes y sus resultados ocupan mucha memoria.",
            "gpu": "Algunos programas mandan cálculos a la GPU.",
            "disco": "Solo guarda resultados de vez en cuando.",
            "red": "Casi no la usa.",
        },
        "minimo": {"cpu": "6 núcleos", "ram": "16 GB", "gpu": "Integrada", "disco": "SSD 512 GB", "red": "Cualquiera"},
        "recomendado": {"cpu": "16–24 núcleos", "ram": "32–64 GB", "gpu": "GPU con CUDA", "disco": "SSD NVMe 1 TB", "red": "Cualquiera"},
    },
    {
        "id": "navegacion", "nombre": "Navegación y streaming", "ejemplo": "20 pestañas y un video en HD",
        "uso": {"cpu": 15, "ram": 6, "gpu": 10, "disco": 20, "red": 50},
        "por_que": {
            "cpu": "Ejecuta el código de las páginas.",
            "ram": "Cada pestaña ocupa cientos de megabytes.",
            "gpu": "Decodifica el video en streaming.",
            "disco": "Solo guarda caché y descargas.",
            "red": "El video en HD consume unos 5–25 Mb/s.",
        },
        "minimo": {"cpu": "2 núcleos", "ram": "4 GB", "gpu": "Integrada", "disco": "SSD 128 GB", "red": "25 Mb/s"},
        "recomendado": {"cpu": "4 núcleos", "ram": "8–16 GB", "gpu": "Integrada", "disco": "SSD 256 GB", "red": "Wi-Fi 6"},
    },
]
