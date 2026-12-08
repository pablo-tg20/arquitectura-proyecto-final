# Silicio · Laboratorio de hardware

Silicio es una aplicación web para ver por dentro distintos aparatos, entender cómo se comparte el
tráfico de datos en la tarjeta madre, medir qué le piden los programas al hardware y elegir el equipo
adecuado para cada lugar de trabajo.

Proyecto final integrador de Arquitectura de Computadoras.

---

## Cómo abrirlo

**Windows:** doble clic en `Silicio.bat`. La primera vez instala lo necesario (tarda un par de minutos);
después solo arranca. Se abre solo en **http://localhost:5180**.

**Mac / Linux:** `./silicio.sh`

**Desde VS Code:** abre la carpeta `silicio` y presiona **Ctrl + Shift + B**: arranca el servidor y la
página al mismo tiempo en la terminal integrada (luego abre http://localhost:5180). La primera vez corre
antes *Terminal → Ejecutar tarea… → Silicio: preparar* (o abre una vez `Silicio.bat`). También está la
tarea *Silicio: pruebas*.

Requisitos: Python 3.11 o más nuevo y Node.js LTS.

Para correr las pruebas del servidor:

```bash
cd backend
python -m pytest -q        # 42 pruebas
```

La API se puede explorar en **http://127.0.0.1:8010/docs** mientras el servidor está encendido.

---

## Qué hace cada módulo

Cada módulo empieza con una **guía de pasos** que resalta lo que toca hacer ahora y termina con un
enlace al módulo siguiente. En el inicio hay un recorrido sugerido del 1 al 5.

### 1 · Componentes: aparatos desarmados
Se elige uno de cinco aparatos (torre gamer, laptop ultraligera, mini PC de oficina, servidor de rack
y consola portátil). Cada uno se dibuja desarmado en seis capas: energía, tarjeta madre, CPU y caché,
memoria y discos, gráficos, y entrada/salida. Las piezas que el aparato no tiene aparecen punteadas.

- Al tocar una pieza se levanta, se dibujan arcos hacia las piezas con que se comunica y se abre su
  ficha con el **modelo real que trae ese aparato** y sus especificaciones.
- **Arquitectura explicada:** cinco pestañas con dibujos sencillos (juego de instrucciones CISC/RISC,
  organización de memoria Von Neumann/Harvard/unificada, taxonomía de Flynn, integración en piezas
  separadas o SoC y ancho de palabra). En cada una se marca dónde cae el aparato elegido, y una tabla
  compara los cinco aparatos lado a lado.
- Buscador (sin importar acentos, también busca en el modelo: «ECC», «batería») y selector de categoría.
  Vista alterna en lista.

### 2 · Chipset: tráfico compartido
Diagrama interactivo con el chipset al centro: el CPU y sus conexiones directas (GPU, RAM, SSD) arriba y los
dispositivos del chipset abajo. Cada bus es un cable cuyo grosor indica su velocidad y por el que viajan puntos
de datos; al pasar el mouse por un cable se ve su nombre y al tocar una tarjeta se explica la pieza. Un «tubo»
sobre el enlace chipset ↔ CPU se llena durante la simulación y se pone rojo si se satura.

La simulación consiste en **encender actividades al mismo tiempo** (copiar a un SSD extra, una memoria
USB, instalar en un SSD SATA, descargar, videollamada…) y pulsar «Simular». La página baja sola al mapa
y narra el proceso en cinco pasos, con paquetes de datos animados sobre las líneas y controles para
pausar, avanzar, regresar o repetir: arrancan las actividades → los controladores reciben los datos →
el chipset los junta en un solo enlace → ¿cabe todo? → llegan al procesador y a la RAM. Al final se
muestra un resumen con el reparto. El servidor reparte el enlace de ≈7.9 GB/s de forma justa: lo que
pide poco recibe todo y lo que sobra se divide entre lo que pide más.

### 3 · Aplicaciones: monitor de recursos
Se eligen tres o más aplicaciones y se muestra cuánto ocupan de un **equipo de prueba fijo**
(Ryzen 5 7600, 16 GB, RTX 4060, NVMe, 1 Gb/s) en unidades reales: % de procesador, GB de RAM, % de GPU,
MB/s de disco y Mb/s de red. La tabla de calor marca «holgado», «exigido» o «al límite». Para cada
aplicación se da la configuración mínima y la recomendada, con el porqué de cada recurso.

### 4 · Ambientes: arma tu equipo y compáralo
Cuatro pasos:
1. **Lugar:** hogar, oficina, laboratorio, centro de datos, comercio o escuela.
2. **Necesidades y presupuesto:** intensidad del trabajo, qué pasa si se apaga, dónde se guardan los datos,
   si se mueve, y presupuesto **bajo, medio o alto** (cada lugar tiene sus propios rangos en pesos).
3. **Arma tu equipo:** formato, procesador, RAM, almacenamiento, gráficos, red y protección, con el precio
   sumándose al instante y una barra que muestra si quedas dentro del presupuesto.
4. **Comparación:** porcentaje de ajuste, veredicto, tu costo contra el de la propuesta sobre la barra del
   presupuesto, y una tabla pieza por pieza (lo que necesita el lugar, lo tuyo con «te falta / justo /
   con margen / te sobra» y lo que propone el sistema). Puedes ajustar tu equipo o usar la propuesta
   como base.

La propuesta **nunca pasa del máximo del presupuesto elegido**: si sobra dinero mejora un nivel lo que más
aprovecha ese lugar; si no alcanza, recorta lo menos importante y dice exactamente qué recortó y cuánto
costaría lo completo.

### 5 · Evaluación: reto de taller
Dos partes calificadas en el servidor: **emparejar** seis piezas con su función y resolver **siete
casos de clientes** (ej. «sus juegos van lentos aunque tiene 32 GB de RAM»). Al final se asigna un nivel:
Aprendiz, Técnico de soporte o Arquitecta/arquitecto de hardware.

Al terminar se abre el **reporte de laboratorio** con confeti: puntaje animado, cuánto falta para el siguiente
nivel, desglose por tema (con tu punto fuerte y lo que conviene reforzar), una **credencial** con tu nombre,
folio y fecha, **logros** desbloqueados, los módulos que visitaste y cada respuesta fallada con la correcta y
su explicación. El reporte se puede imprimir o guardar como PDF desde el navegador.

---

## Construcción

| Parte | Tecnología |
|---|---|
| Interfaz | React 18 + Vite, CSS propio (paleta viva, fondo difuminado animado, tarjetas translúcidas), iconos y dibujos SVG hechos a mano |
| Servidor | Python + FastAPI, validación con Pydantic |
| Pruebas | pytest + cliente de pruebas de FastAPI |

```
silicio/
├── backend/
│   ├── app.py          rutas HTTP y respuestas de error (422 con mensaje en español)
│   ├── catalogo/       datos: piezas, dispositivos, buses y actividades, programas, escenarios, reactivos
│   ├── servicios/      reglas de cada módulo, sin nada de HTTP
│   └── pruebas/
├── frontend/src/
│   ├── App.jsx         navegación por hash y barras de pestañas
│   ├── api.js          única puerta hacia el servidor
│   ├── vistas/         una vista por módulo
│   └── ui/             Capas.jsx (vista explosionada), estados, iconos
├── docs/               capturas y resultado de las pruebas
└── Silicio.bat · silicio.sh
```

### Rutas de la API

```
GET  /api/dispositivos                         lista de aparatos
GET  /api/dispositivos/{id}                    piezas, ausentes y arquitectura
GET  /api/dispositivos/{id}/buscar?q=&categoria=
GET  /api/dispositivos/{id}/piezas/{pieza}     ficha con modelo y especificaciones
GET  /api/chipset/mapa                         nodos, buses, controladores y actividades
POST /api/chipset/trafico      {activas: [...]}
GET  /api/aplicaciones
POST /api/aplicaciones/comparar {ids: [...]}
GET  /api/ambientes
POST /api/ambientes/evaluar   {escenario, intensidad, criticidad, datos, movilidad, presupuesto, mi_equipo}
GET  /api/arquitecturas                        clasificación de los 5 aparatos
GET  /api/evaluacion
POST /api/evaluacion/parejas   {parejas: {pieza: función}}
POST /api/evaluacion/caso      {caso, opcion}
POST /api/evaluacion/resultado {parejas, casos}   → nivel, desglose por tema y repaso
```

### Validación
Cada formulario revisa sus datos antes de enviarlos (mensajes junto al campo) y el servidor vuelve a
revisarlos; si algo no cuadra responde 422 con un mensaje claro que la interfaz muestra tal cual.
Mientras se cargan datos aparecen bloques de espera, y si el servidor está apagado se ofrece volver a intentar.

---

## Mapa de navegación

```mermaid
flowchart TD
    I((Inicio)) --> C[Componentes<br/>elegir aparato → capas → ficha]
    I --> H[Chipset<br/>diagrama → encender actividades → reparto]
    I --> A[Aplicaciones<br/>elegir 3+ → monitor de recursos → requisitos]
    I --> M[Ambientes<br/>lugar → 4 preguntas → recomendación]
    I --> E[Evaluación<br/>parejas → casos → reporte]
```

## Buses representados en el módulo 2

```mermaid
flowchart LR
    GPU ---|PCIe 4.0 x16 · 31.5 GB/s| CPU
    CPU ---|DDR5 · 89.6 GB/s| RAM
    CPU ---|PCIe 4.0 x4 · 7.9 GB/s| SSD[SSD principal]
    CPU ===|enlace compartido · 7.9 GB/s| CH[Chipset]
    CH ---|PCIe 4.0 x4| M2[SSD extra]
    CH ---|USB 3.2 · 2.5 GB/s| USB
    CH ---|SATA III · 0.6 GB/s| SATA
    CH ---|PCIe x1 · 1 GB/s| RED[Red]
    CH --- AUD[Audio]
    CH --- UEFI
```

## Guía rápida de uso

1. En **Inicio** entra al módulo que quieras; no hay orden obligatorio.
2. **Componentes:** elige un aparato arriba. Toca piezas en el dibujo o en la guía; la ficha se cierra con la X o con Esc.
3. **Chipset:** toca las tarjetas del diagrama para leer qué hacen. Enciende actividades, pulsa «Simular» y sigue la narración paso a paso.
4. **Aplicaciones:** marca al menos tres y pulsa «Medir uso». Abre cada aplicación para ver su equipo mínimo y recomendado.
5. **Ambientes:** elige un lugar, responde las preguntas, elige presupuesto, arma tu equipo y compáralo con la propuesta.
6. **Evaluación:** une piezas con funciones, revisa, resuelve los casos y mira tu reporte final (credencial, logros y repaso).

Las cifras de hardware son valores típicos aproximados con fines didácticos.
