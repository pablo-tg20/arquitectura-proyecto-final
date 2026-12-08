"""Buses de una PC de escritorio actual y lo que cuelga del chipset (módulo Chipset).

Anchos de banda teóricos aproximados en GB/s; None = señal o control sin transferencia masiva.
El dibujo (mapa tipo metro) lo arma el frontend; aquí solo van los datos.
"""

NODOS = [
    {"id": "monitor", "nombre": "Monitor", "categoria": "entrada_salida",
     "funcion": "Muestra la imagen que ya dibujó la GPU."},
    {"id": "gpu", "nombre": "GPU", "categoria": "graficos",
     "funcion": "Tiene 16 líneas PCIe propias directo al procesador; no pasa por el chipset."},
    {"id": "cpu", "nombre": "CPU", "categoria": "procesamiento",
     "funcion": "Trae dentro el controlador de memoria y las líneas PCIe más rápidas."},
    {"id": "ram", "nombre": "RAM", "categoria": "memoria",
     "funcion": "Conectada al controlador de memoria que vive dentro del procesador."},
    {"id": "ssd", "nombre": "SSD principal", "categoria": "almacenamiento",
     "funcion": "Usa 4 líneas PCIe directas al procesador."},
    {"id": "chipset", "nombre": "Chipset", "categoria": "placa",
     "funcion": "Recibe un solo enlace del procesador y lo reparte entre todos sus controladores."},
    {"id": "m2", "nombre": "SSD extra (M.2)", "categoria": "almacenamiento",
     "funcion": "Ranura M.2 que depende del chipset: comparte el enlace con todo lo demás."},
    {"id": "audio", "nombre": "Audio", "categoria": "entrada_salida",
     "funcion": "Códec de sonido para bocinas, audífonos y micrófono."},
    {"id": "red", "nombre": "Red", "categoria": "entrada_salida",
     "funcion": "Controlador Ethernet y Wi-Fi."},
    {"id": "usb", "nombre": "USB", "categoria": "entrada_salida",
     "funcion": "Teclado, mouse, cámara, memorias y otros periféricos."},
    {"id": "hdd", "nombre": "SATA", "categoria": "almacenamiento",
     "funcion": "Puertos para discos duros y SSD de 2.5\"."},
    {"id": "uefi", "nombre": "UEFI", "categoria": "placa",
     "funcion": "Chip con el firmware que arranca la computadora."},
]

BUSES = [
    {"a": "cpu", "b": "ram", "nombre": "DDR5 doble canal", "ancho_banda": 89.6},
    {"a": "cpu", "b": "gpu", "nombre": "PCIe 4.0 x16", "ancho_banda": 31.5},
    {"a": "cpu", "b": "ssd", "nombre": "PCIe 4.0 x4", "ancho_banda": 7.9},
    {"a": "cpu", "b": "chipset", "nombre": "Enlace del chipset (PCIe 4.0 x4)", "ancho_banda": 7.9},
    {"a": "gpu", "b": "monitor", "nombre": "DisplayPort", "ancho_banda": None},
    {"a": "chipset", "b": "m2", "nombre": "PCIe 4.0 x4", "ancho_banda": 7.9},
    {"a": "chipset", "b": "audio", "nombre": "HD Audio", "ancho_banda": None},
    {"a": "chipset", "b": "red", "nombre": "PCIe x1", "ancho_banda": 1.0},
    {"a": "chipset", "b": "usb", "nombre": "USB 3.2", "ancho_banda": 2.5},
    {"a": "chipset", "b": "hdd", "nombre": "SATA III", "ancho_banda": 0.6},
    {"a": "chipset", "b": "uefi", "nombre": "SPI", "ancho_banda": None},
]

ENLACE_CHIPSET = 7.9  # GB/s que el chipset comparte entre todo lo que tiene conectado

# Controladores que viven dentro del chipset
CONTROLADORES = [
    {"id": "usb", "nombre": "Controlador USB", "atiende": "Teclado, mouse, cámara y memorias"},
    {"id": "hdd", "nombre": "Controlador SATA", "atiende": "Discos duros y SSD de 2.5\""},
    {"id": "red", "nombre": "Controlador de red", "atiende": "Ethernet y Wi-Fi"},
    {"id": "audio", "nombre": "Controlador de audio", "atiende": "Bocinas, audífonos y micrófono"},
    {"id": "m2", "nombre": "Líneas PCIe extra", "atiende": "SSD M.2 adicional y tarjetas de expansión"},
    {"id": "uefi", "nombre": "Interfaz SPI", "atiende": "Firmware de arranque (UEFI)"},
]

# Actividades que se pueden encender al mismo tiempo para ver cuánto se llena el enlace
ACTIVIDADES = [
    {"id": "copia_m2", "nombre": "Copiar una carpeta al SSD extra", "nodo": "m2", "demanda": 6.5},
    {"id": "memoria_usb", "nombre": "Pasar fotos a una memoria USB rápida", "nodo": "usb", "demanda": 1.0},
    {"id": "camara", "nombre": "Videollamada con cámara USB", "nodo": "usb", "demanda": 0.01},
    {"id": "ssd_sata", "nombre": "Instalar un juego en un SSD SATA", "nodo": "hdd", "demanda": 0.55},
    {"id": "disco_duro", "nombre": "Respaldar archivos en el disco duro", "nodo": "hdd", "demanda": 0.2},
    {"id": "descarga", "nombre": "Descargar por Ethernet de 2.5 Gb", "nodo": "red", "demanda": 0.31},
    {"id": "musica", "nombre": "Escuchar música", "nodo": "audio", "demanda": 0.0002},
]

# Lo que va directo al procesador y no se entera de que el chipset está ocupado
DIRECTOS = ["RAM", "GPU", "SSD principal"]
