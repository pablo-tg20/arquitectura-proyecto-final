"""Actividades del módulo Evaluación: emparejar piezas con su función y resolver casos de taller.
Las respuestas correctas nunca se mandan al navegador antes de que la persona conteste."""

# Parejas: pieza -> clave de su función. Las funciones se muestran en el orden de ORDEN_FUNCIONES.
PAREJAS = {
    "Procesador": "f_ejecuta",
    "Memoria RAM": "f_mesa",
    "Caché": "f_copia",
    "Chipset": "f_reparte",
    "Gráficos": "f_dibuja",
    "SSD": "f_guarda",
}

FUNCIONES = {
    "f_guarda": "Conserva tus archivos aunque se vaya la luz",
    "f_reparte": "Comparte un enlace con el procesador entre USB, SATA, red y audio",
    "f_ejecuta": "Ejecuta las instrucciones de los programas",
    "f_dibuja": "Convierte datos en imagen con miles de núcleos pequeños",
    "f_mesa": "Tiene los programas abiertos y se borra al apagar",
    "f_copia": "Guarda dentro del procesador copias de lo más usado",
}

ORDEN_FUNCIONES = ["f_guarda", "f_reparte", "f_ejecuta", "f_dibuja", "f_mesa", "f_copia"]

# Módulo de Silicio donde se repasa el tema de cada caso (mismo orden que CASOS)
TEMA_CASOS = ["componentes", "componentes", "aplicaciones", "chipset", "ambientes", "ambientes", "componentes"]
TEMAS = {
    "componentes": "Piezas y arquitectura",
    "chipset": "Buses y chipset",
    "aplicaciones": "Recursos de los programas",
    "ambientes": "Equipo para cada lugar",
}

CASOS = [
    {
        "titulo": "Juegos lentos con mucha memoria",
        "texto": "Mariana compró una laptop con 32 GB de RAM y procesador de 8 núcleos, pero sus juegos van a 20 cuadros por segundo. Solo tiene gráficos integrados.",
        "pregunta": "¿Qué pieza limita sus juegos?",
        "opciones": ["La memoria RAM", "Los gráficos", "La tarjeta de red", "La batería"],
        "correcta": 1,
        "explicacion": "En los juegos manda la GPU. Con gráficos integrados, de nada sirve tener mucha RAM.",
    },
    {
        "titulo": "Encendido eterno",
        "texto": "Una PC de oficina tarda 3 minutos en encender y abrir el correo. El monitor de recursos muestra el disco duro al 100 % y el procesador al 15 %.",
        "pregunta": "¿Qué mejora tendría más efecto?",
        "opciones": ["Cambiar el disco duro por un SSD", "Poner una GPU dedicada", "Cambiar el monitor", "Agregar otro teclado"],
        "correcta": 0,
        "explicacion": "El disco mecánico está saturado. Un SSD lee decenas de veces más rápido y el arranque baja a segundos.",
    },
    {
        "titulo": "Navegador que se arrastra",
        "texto": "Luis trabaja con 40 pestañas y una hoja de cálculo enorme. El procesador está al 20 %, pero la memoria al 98 %.",
        "pregunta": "¿Qué conviene ampliar?",
        "opciones": ["La caché", "La memoria RAM", "La fuente de poder", "El almacenamiento extra"],
        "correcta": 1,
        "explicacion": "Con la RAM llena, el sistema usa el disco como memoria temporal y todo se vuelve lento.",
    },
    {
        "titulo": "Dos SSD que no vuelan",
        "texto": "Ana instaló un segundo SSD NVMe en la ranura M.2 del chipset y, al mismo tiempo, copia fotos a una memoria USB y descarga un juego. Todo va más lento de lo esperado.",
        "pregunta": "¿Por qué pasa?",
        "opciones": [
            "Porque la RAM es muy lenta",
            "Porque todo lo que cuelga del chipset comparte un solo enlace con el procesador",
            "Porque la GPU está ocupada",
            "Porque los SSD no funcionan con USB",
        ],
        "correcta": 1,
        "explicacion": "El chipset reparte un enlace de ≈8 GB/s entre todos sus dispositivos; si se llena, cada uno recibe menos.",
    },
    {
        "titulo": "Ventas perdidas",
        "texto": "Una tienda pierde ventas porque, cuando se va la luz unos segundos, la caja se reinicia y tarda en volver.",
        "pregunta": "¿Qué le recomiendas?",
        "opciones": ["Un monitor más grande", "Un no-break (UPS)", "Más núcleos en el procesador", "Una GPU dedicada"],
        "correcta": 1,
        "explicacion": "Un no-break da energía unos minutos y evita que el equipo se apague con los cortes cortos.",
    },
    {
        "titulo": "Servidor sin respaldo",
        "texto": "El servidor de una escuela guardaba las calificaciones en un solo disco. El disco falló y se perdió la información de un mes.",
        "pregunta": "¿Qué habría evitado la pérdida?",
        "opciones": ["Discos en espejo (RAID 1) y respaldos automáticos", "Más memoria caché", "Un teclado inalámbrico", "Una pantalla táctil"],
        "correcta": 0,
        "explicacion": "Con RAID 1 hay dos copias en discos distintos, y el respaldo protege incluso si fallan ambos.",
    },
    {
        "titulo": "El misterio de la caché",
        "texto": "Dos procesadores tienen los mismos núcleos y la misma frecuencia, pero uno tiene el triple de caché L3 y va más rápido en juegos.",
        "pregunta": "¿Por qué ayuda la caché?",
        "opciones": [
            "Porque guarda los juegos instalados",
            "Porque evita esperar a la RAM cuando el dato ya está cerca del procesador",
            "Porque enfría al procesador",
            "Porque aumenta la resolución de la pantalla",
        ],
        "correcta": 1,
        "explicacion": "La caché responde en nanosegundos; cada dato que se encuentra ahí es un viaje menos a la RAM.",
    },
]

NIVELES = [  # (porcentaje mínimo, nombre, mensaje)
    (85, "Arquitecta / arquitecto de hardware", "Diagnosticas como profesional."),
    (60, "Técnico de soporte", "Vas muy bien; repasa los casos que fallaste."),
    (0, "Aprendiz", "Vuelve a explorar los módulos y lo intentas otra vez."),
]
