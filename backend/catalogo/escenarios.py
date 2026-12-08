"""Ambientes de servicio, opciones para armar un equipo y reglas de lo que necesita cada lugar (módulo Ambientes).

Precios aproximados en pesos mexicanos por equipo, solo como referencia didáctica.
Cada recurso tiene niveles del 1 (lo más sencillo) en adelante.
"""

ESCENARIOS = [
    {"id": "hogar", "nombre": "Hogar", "descripcion": "Tareas, entretenimiento y videollamadas en familia.",
     "formato": "laptop", "perifericos": ["Cámara web", "Audífonos con micrófono", "Impresora de tinta"],
     "arquitectura": "Propósito general x86-64 o ARM. Importan más el consumo y el precio que la potencia; "
                     "un SoC ARM gasta poca batería y un x86-64 corre cualquier programa.",
     "base": {"cpu": 2, "ram": 1, "almacenamiento": 1, "gpu": 1, "red": 1, "proteccion": 1},
     "prioridad": ["ram", "almacenamiento", "cpu"],
     "presupuestos": {"bajo": [7000, 12000], "medio": [12000, 20000], "alto": [20000, 35000]}},
    {"id": "oficina", "nombre": "Oficina", "descripcion": "Documentos, correo y sistemas administrativos.",
     "formato": "minipc", "perifericos": ["Dos monitores", "Impresora en red", "Diadema para llamadas"],
     "arquitectura": "x86-64 por compatibilidad con programas administrativos (CISC). Conviene que todos "
                     "los equipos sean iguales para repararlos o cambiarlos rápido.",
     "base": {"cpu": 2, "ram": 2, "almacenamiento": 1, "gpu": 1, "red": 2, "proteccion": 1},
     "prioridad": ["ram", "almacenamiento", "cpu"],
     "presupuestos": {"bajo": [8000, 13000], "medio": [13000, 20000], "alto": [20000, 30000]}},
    {"id": "laboratorio", "nombre": "Laboratorio", "descripcion": "Programación, simulación, CAD y prácticas.",
     "formato": "torre", "perifericos": ["Monitor de 27\"", "Proyector", "Concentrador USB para tarjetas de desarrollo"],
     "arquitectura": "x86-64 multinúcleo (MIMD): las simulaciones reparten el trabajo entre núcleos. "
                     "Una torre permite agregar GPU o memoria cuando cambian las prácticas.",
     "base": {"cpu": 3, "ram": 2, "almacenamiento": 2, "gpu": 1, "red": 2, "proteccion": 1},
     "prioridad": ["cpu", "ram", "gpu", "almacenamiento"],
     "presupuestos": {"bajo": [10000, 17000], "medio": [17000, 28000], "alto": [28000, 45000]}},
    {"id": "centro_datos", "nombre": "Centro de datos", "descripcion": "Servidores que atienden páginas y bases de datos.",
     "formato": "rack", "perifericos": ["Consola remota", "Switch administrable", "Rack con PDU"],
     "arquitectura": "Servidores x86-64 o ARM con decenas de núcleos (MIMD), memoria ECC y acceso NUMA. "
                     "Todo va duplicado porque deben funcionar 24/7.",
     "base": {"cpu": 4, "ram": 4, "almacenamiento": 4, "gpu": 1, "red": 4, "proteccion": 3},
     "prioridad": ["ram", "almacenamiento", "cpu", "proteccion"],
     "presupuestos": {"bajo": [40000, 80000], "medio": [80000, 140000], "alto": [140000, 250000]}},
    {"id": "comercio", "nombre": "Comercio", "descripcion": "Punto de venta, inventario y cobro.",
     "formato": "pos", "perifericos": ["Lector de código de barras", "Impresora de tickets", "Cajón de dinero"],
     "arquitectura": "Equipo compacto de bajo consumo, x86-64 o ARM. No necesita potencia, sino puertos "
                     "USB para periféricos y no fallar durante la venta.",
     "base": {"cpu": 1, "ram": 1, "almacenamiento": 1, "gpu": 1, "red": 2, "proteccion": 2},
     "prioridad": ["proteccion", "almacenamiento", "ram"],
     "presupuestos": {"bajo": [7000, 11000], "medio": [11000, 16000], "alto": [16000, 25000]}},
    {"id": "escuela", "nombre": "Escuela", "descripcion": "Centros de cómputo y salones para clases.",
     "formato": "minipc", "perifericos": ["Audífonos", "Proyector en el salón", "Cámara para clases híbridas"],
     "arquitectura": "Equipos iguales administrados desde un solo lugar: x86-64 o Chromebooks ARM (RISC) "
                     "que consumen poco y aguantan uso diario.",
     "base": {"cpu": 2, "ram": 2, "almacenamiento": 1, "gpu": 1, "red": 2, "proteccion": 1},
     "prioridad": ["ram", "almacenamiento"],
     "presupuestos": {"bajo": [6000, 10000], "medio": [10000, 15000], "alto": [15000, 24000]}},
]

RECURSOS = {
    "cpu": "Procesador", "ram": "Memoria RAM", "almacenamiento": "Almacenamiento",
    "gpu": "Gráficos", "red": "Red", "proteccion": "Protección",
}

# Opciones por recurso: nivel -> (nombre, precio)
OPCIONES = {
    "cpu": {1: ("2 núcleos básicos", 1500), 2: ("4 núcleos", 2800), 3: ("6–8 núcleos", 4500),
            4: ("12–16 núcleos", 8000), 5: ("32 núcleos de servidor", 22000)},
    "ram": {1: ("8 GB", 600), 2: ("16 GB", 1200), 3: ("32 GB", 2400), 4: ("64 GB ECC", 6000), 5: ("256 GB ECC", 22000)},
    "almacenamiento": {1: ("SSD 256 GB", 600), 2: ("SSD 512 GB", 900), 3: ("SSD NVMe 1 TB", 1500),
                       4: ("NVMe 2 TB", 2800), 5: ("4 × NVMe en RAID 10", 14000)},
    "gpu": {1: ("Integrada", 0), 2: ("Dedicada básica 4 GB", 2800), 3: ("Media 8 GB", 6500), 4: ("Alta 12–16 GB", 13000)},
    "red": {1: ("Wi-Fi 6", 300), 2: ("Ethernet 1 Gb + Wi-Fi", 500), 3: ("Ethernet 2.5 Gb", 900), 4: ("2 × Ethernet 10 Gb", 4500)},
    "proteccion": {1: ("Ninguna", 0), 2: ("No-break (UPS)", 1800), 3: ("UPS + discos en espejo", 3800),
                   4: ("UPS + RAID + fuentes redundantes", 9000)},
}

FORMATOS = {
    "laptop": ("Laptop", 2500, "Trae pantalla, teclado y batería; se puede mover."),
    "minipc": ("Mini PC", 0, "Cabe detrás del monitor y consume poco."),
    "torre": ("Torre", 1500, "Deja espacio para agregar GPU, discos y memoria."),
    "pos": ("Terminal punto de venta", 2000, "Compacta, con puertos para lector, impresora y cajón."),
    "rack": ("Servidor de rack", 12000, "Va en un gabinete del centro de datos con piezas duplicadas."),
}

COSTO_BASE = 2500  # gabinete, tarjeta madre y fuente básicos

INTENSIDADES = {
    "ligera": {"nombre": "Ligera", "ejemplo": "Documentos, internet, cobro"},
    "media": {"nombre": "Media", "ejemplo": "Programación, multitarea, diseño sencillo"},
    "pesada": {"nombre": "Pesada", "ejemplo": "Simulación, video, CAD, muchos usuarios"},
}

CRITICIDADES = {
    "baja": "No pasa nada grave",
    "media": "Se interrumpe el trabajo",
    "alta": "Se pierde dinero o información",
}

DATOS = {"local": "En el propio equipo", "nube": "En la nube", "ambos": "En los dos lados"}

MOVILIDAD = {"fijo": "Se queda en un solo lugar", "movil": "Se mueve de un lugar a otro"}

PRESUPUESTOS = {"bajo": "Bajo", "medio": "Medio", "alto": "Alto"}
