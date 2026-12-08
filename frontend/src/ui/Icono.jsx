// Icono.jsx: iconos lineales propios (24×24, trazo redondeado). Uso: <Icono nombre="cpu" />

const TRAZOS = {
  cpu: 'M7 7h10v10H7zM10 10h4v4h-4zM9 3v4M15 3v4M9 17v4M15 17v4M3 9h4M3 15h4M17 9h4M17 15h4',
  ram: 'M3 7h18v9H3zM6 16v3M10 16v3M14 16v3M18 16v3M7 10v3M11 10v3M15 10v3',
  cache: 'M12 3l9 5-9 5-9-5zM3 13l9 5 9-5M3 17l9 5 9-5',
  placa: 'M4 4h16v16H4zM8 8h5v5H8zM16 8v2M16 13v3M8 16h3',
  chipset: 'M9 9h6v6H9zM12 3v6M12 15v6M3 12h6M15 12h6M5 5l4 4M19 19l-4-4',
  ssd: 'M4 7h16v10H4zM8 11h4M15 11h1.5M8 14h8',
  hdd: 'M4 5h16v14H4zM12 12m-3.5 0a3.5 3.5 0 1 0 7 0a3.5 3.5 0 1 0-7 0M12 12h.01M17 16.5h.01',
  gpu: 'M3 7h18v10H3zM9 12m-3 0a3 3 0 1 0 6 0a3 3 0 1 0-6 0M15 10h3M15 14h3M5 17v3',
  teclado: 'M3 7h18v10H3zM7 10h.01M11 10h.01M15 10h.01M17 10h.01M7 13h.01M17 13h.01M9 14h6',
  monitor: 'M3 4h18v12H3zM8 20h8M12 16v4',
  red: 'M2 9a15 15 0 0 1 20 0M5 12.5a10 10 0 0 1 14 0M8.5 16a5 5 0 0 1 7 0M12 19.5h.01',
  fuente: 'M13 2L5 13h6l-1 9 8-11h-6z',
  inicio: 'M3 11l9-7 9 7M5 10v10h5v-6h4v6h5V10',
  buses: 'M5 6m-2 0a2 2 0 1 0 4 0a2 2 0 1 0-4 0M19 6m-2 0a2 2 0 1 0 4 0a2 2 0 1 0-4 0M12 18m-2 0a2 2 0 1 0 4 0a2 2 0 1 0-4 0M7 6h10M6 8l5 8M18 8l-5 8',
  apps: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
  edificio: 'M4 21V5l8-3 8 3v16M9 21v-5h6v5M8 8h.01M12 8h.01M16 8h.01M8 12h.01M12 12h.01M16 12h.01M2 21h20',
  quiz: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14M12 17h.01',
  buscar: 'M11 11m-7 0a7 7 0 1 0 14 0a7 7 0 1 0-14 0M20 20l-4-4',
  check: 'M5 12.5l4.5 4.5L19 7.5',
  equis: 'M6 6l12 12M18 6L6 18',
  flecha: 'M5 12h14M13 6l6 6-6 6',
  atras: 'M19 12H5M11 6l-6 6 6 6',
  play: 'M7 5l12 7-12 7z',
  pausa: 'M8 5v14M16 5v14',
  reiniciar: 'M4 12a8 8 0 1 0 2.3-5.7M4 4v5h5',
  alerta: 'M12 3l10 18H2zM12 10v5M12 18h.01',
  info: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 11v5M12 8h.01',
  rayo: 'M13 2L5 13h6l-1 9 8-11h-6z',
  hogar: 'M3 11l9-7 9 7M5 10v10h5v-6h4v6h5V10',
  casa: 'M3 11l9-7 9 7M5 10v10h14V10',
  oficina: 'M4 21V7h10v14M14 11h6v10M7 10h4M7 14h4M7 18h4M2 21h20',
  laboratorio: 'M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.7 3h10.6a2 2 0 0 0 1.7-3l-5-9V3M7 15h10',
  centro_datos: 'M4 4h16v5H4zM4 9h16v5H4zM4 14h16v5H4zM8 6.5h.01M8 11.5h.01M8 16.5h.01',
  comercio: 'M3 9l2-5h14l2 5M3 9h18v2a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0zM5 13v7h14v-7',
  escuela: 'M2 9l10-5 10 5-10 5zM6 11v5c3 2.5 9 2.5 12 0v-5M22 9v6',
  videojuegos: 'M6 9h12a4 4 0 0 1 0 8c-1.5 0-2.5-1-3.5-2h-5C8.5 16 7.5 17 6 17a4 4 0 0 1 0-8zM8 11v4M6 13h4M15.5 12h.01M17.5 14h.01',
  video: 'M3 6h13v12H3zM16 10l5-3v10l-5-3',
  base_datos: 'M12 3c4.4 0 8 1.3 8 3s-3.6 3-8 3-8-1.3-8-3 3.6-3 8-3zM4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3',
  simulacion: 'M3 20h18M5 17l4-6 4 3 6-9M17 5h2v2',
  navegacion: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18',
  estrella: 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z',
  capas: 'M12 3l9 5-9 5-9-5zM3 13l9 5 9-5',
  trofeo: 'M8 4h8v5a4 4 0 0 1-8 0zM8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8 21h8M9 17h6v4H9z',
  imprimir: 'M7 9V3h10v6M7 17H4v-7h16v7h-3M7 14h10v7H7z',
  medalla: 'M8 3l2 6M16 3l-2 6M12 21a6 6 0 1 0 0-12 6 6 0 0 0 0 12zM12 13l1 2h2l-1.5 1.5.5 2-2-1-2 1 .5-2L9 15h2z',
  objetivo: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM12 13a1 1 0 1 0 0-2 1 1 0 0 0 0 2z',
  chispa: 'M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M18 6l-2.5 2.5M8.5 15.5L6 18',
  ruta: 'M6 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM18 9a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM8 17h7a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h7',
  libro: 'M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 19V5M9 7h6',
}

export default function Icono({ nombre, tamano = 20, grosor = 1.8, className = '' }) {
  const d = TRAZOS[nombre] || TRAZOS.info
  return (
    <svg
      className={`icono ${className}`}
      width={tamano}
      height={tamano}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={grosor}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={d} />
    </svg>
  )
}
