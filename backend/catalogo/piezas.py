"""Qué es cada pieza (módulo Componentes). Lo que cambia de un aparato a otro
(modelo y especificaciones) vive en catalogo/dispositivos.py."""

CATEGORIAS = {
    "procesamiento": "Procesamiento",
    "memoria": "Memoria",
    "almacenamiento": "Almacenamiento",
    "graficos": "Gráficos",
    "entrada_salida": "Entrada/Salida",
    "placa": "Placa y buses",
    "energia": "Energía",
}

PIEZAS = [
    {
        "id": "cpu", "nombre": "Procesador", "categoria": "procesamiento",
        "funcion": "Es el cerebro que ejecuta las instrucciones de cada programa.",
        "detalle": "Toma una instrucción, la interpreta, la ejecuta y guarda el resultado, miles de millones de "
        "veces por segundo. Tiene varios núcleos para atender varias tareas a la vez.",
        "comunica_con": ["cache", "ram", "gpu", "ssd", "chipset"],
    },
    {
        "id": "cache", "nombre": "Caché", "categoria": "memoria",
        "funcion": "Memoria diminuta y ultrarrápida dentro del procesador.",
        "detalle": "Guarda copias de lo que el procesador acaba de usar. Si lo que busca está ahí, no tiene que "
        "esperar a la RAM, que es decenas de veces más lenta.",
        "comunica_con": ["cpu", "ram"],
    },
    {
        "id": "ram", "nombre": "Memoria RAM", "categoria": "memoria",
        "funcion": "Mesa de trabajo donde están los programas que tienes abiertos.",
        "detalle": "Es rápida pero se borra al apagar. Si se llena, el sistema empieza a usar el disco como "
        "respaldo y todo se siente lento.",
        "comunica_con": ["cpu", "cache", "placa"],
    },
    {
        "id": "placa", "nombre": "Tarjeta madre", "categoria": "placa",
        "funcion": "Base que sostiene y conecta a todas las demás piezas.",
        "detalle": "Sus pistas de cobre forman los buses por donde viajan datos y energía. Ahí están el socket "
        "del procesador, las ranuras de memoria y expansión, el chipset y el firmware de arranque.",
        "comunica_con": ["cpu", "ram", "chipset", "gpu", "ssd", "fuente"],
    },
    {
        "id": "chipset", "nombre": "Chipset", "categoria": "placa",
        "funcion": "Concentrador que conecta al procesador con los dispositivos más lentos.",
        "detalle": "Recibe un solo enlace desde el procesador y lo comparte entre USB, discos SATA, red y audio. "
        "En celulares y consolas viene integrado dentro del mismo chip que el procesador.",
        "comunica_con": ["cpu", "hdd", "teclado", "monitor", "red", "placa"],
    },
    {
        "id": "ssd", "nombre": "Almacenamiento principal", "categoria": "almacenamiento",
        "funcion": "Guarda el sistema operativo y tus archivos aunque no haya energía.",
        "detalle": "Hoy casi siempre es memoria flash (SSD). Los de tipo NVMe se conectan directo al procesador "
        "y leen varios gigabytes por segundo.",
        "comunica_con": ["cpu", "ram"],
    },
    {
        "id": "hdd", "nombre": "Almacenamiento extra", "categoria": "almacenamiento",
        "funcion": "Espacio adicional para respaldos o archivos grandes.",
        "detalle": "Suele ser un disco duro mecánico o un SSD SATA conectado al chipset. Es más barato por "
        "gigabyte, pero más lento.",
        "comunica_con": ["chipset"],
    },
    {
        "id": "gpu", "nombre": "Gráficos", "categoria": "graficos",
        "funcion": "Convierte datos en la imagen que ves, usando miles de núcleos pequeños.",
        "detalle": "Puede ser una tarjeta dedicada con memoria propia o venir integrada en el procesador. "
        "También acelera video e inteligencia artificial.",
        "comunica_con": ["cpu", "monitor", "placa"],
    },
    {
        "id": "teclado", "nombre": "Entrada", "categoria": "entrada_salida",
        "funcion": "Por donde la persona le da datos y órdenes al equipo.",
        "detalle": "Teclado, mouse, controles, pantalla táctil o micrófono. Cada acción viaja como una señal "
        "pequeña que interrumpe al procesador para que la atienda.",
        "comunica_con": ["chipset"],
    },
    {
        "id": "monitor", "nombre": "Salida", "categoria": "entrada_salida",
        "funcion": "Por donde el equipo le muestra resultados a la persona.",
        "detalle": "Pantalla, bocinas o audífonos. La imagen llega desde los gráficos y el sonido desde un "
        "controlador de audio.",
        "comunica_con": ["gpu", "chipset"],
    },
    {
        "id": "red", "nombre": "Red", "categoria": "entrada_salida",
        "funcion": "Conecta el equipo con otros equipos e internet.",
        "detalle": "Puede ser por cable (Ethernet) o inalámbrica (Wi-Fi). Convierte los datos en señales "
        "eléctricas o de radio.",
        "comunica_con": ["chipset"],
    },
    {
        "id": "fuente", "nombre": "Energía", "categoria": "energia",
        "funcion": "Entrega a cada pieza el voltaje que necesita.",
        "detalle": "En equipos de escritorio es una fuente que convierte la corriente de la pared; en equipos "
        "portátiles es una batería con su cargador.",
        "comunica_con": ["placa"],
    },
]
