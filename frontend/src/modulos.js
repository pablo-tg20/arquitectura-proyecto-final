// modulos.js: lista de módulos (navegación e inicio) y utilidades compartidas

export const MODULOS = [
  { ruta: 'componentes', nombre: 'Componentes', corto: 'Piezas', icono: 'cpu', color: 'menta',
    descripcion: 'Desarma una torre gamer, una laptop, un servidor y más; compara qué lleva cada uno por dentro.' },
  { ruta: 'chipset', nombre: 'Chipset', corto: 'Chipset', icono: 'buses', color: 'cielo',
    descripcion: 'Enciende varias tareas a la vez y mira cómo se llena el enlace que comparte el chipset.' },
  { ruta: 'aplicaciones', nombre: 'Aplicaciones', corto: 'Apps', icono: 'apps', color: 'coral',
    descripcion: 'Mira cuánto procesador, memoria y gráficos ocupa cada programa.' },
  { ruta: 'ambientes', nombre: 'Ambientes', corto: 'Ambientes', icono: 'edificio', color: 'mantequilla',
    descripcion: 'Describe un lugar y sus necesidades; te decimos qué equipo le queda.' },
  { ruta: 'evaluacion', nombre: 'Evaluación', corto: 'Reto', icono: 'quiz', color: 'lavanda',
    descripcion: 'Empareja piezas con su función y resuelve casos reales de taller.' },
]

export const ICONO_PIEZA = {
  cpu: 'cpu', cache: 'cache', ram: 'ram', placa: 'placa', chipset: 'chipset', ssd: 'ssd', hdd: 'hdd',
  gpu: 'gpu', teclado: 'teclado', monitor: 'monitor', red: 'red', fuente: 'fuente',
  usb: 'teclado', audio: 'monitor', uefi: 'placa', m2: 'ssd',
}

export const formatoPesos = (n) =>
  new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN', maximumFractionDigits: 0 }).format(n)
