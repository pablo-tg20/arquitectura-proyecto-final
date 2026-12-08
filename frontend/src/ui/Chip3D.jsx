// Chip3D.jsx · Procesador en 3D (CSS 3D + SVG): tarjeta, sustrato con contactos dorados y tapa metálica.
// Se inclina siguiendo el mouse y por las pistas viajan datos de colores.

import { useRef } from 'react'

const COLORES = ['#14c8b2', '#3d9bff', '#9d7bff', '#ff5fa8', '#ff7a59', '#ffc233']
const DESFASES = [100, 130, 160, 190, 220]

// Pistas desde las orillas de la tarjeta (320 × 320) hasta el sustrato (60…260)
const PISTAS = []
DESFASES.forEach((o, i) => {
  const j = (i - 2) * 9
  PISTAS.push(`M0 ${o + j} H24 L40 ${o} H60`) // izquierda
  PISTAS.push(`M320 ${o - j} H296 L280 ${o} H260`) // derecha
  PISTAS.push(`M${o + j} 0 V24 L${o} 40 V60`) // arriba
  PISTAS.push(`M${o - j} 320 V296 L${o} 280 V260`) // abajo
})

const capas = (n, clase) => Array.from({ length: n }, (_, i) => <div key={i} className={clase} style={{ '--z': `${i * 2}px` }} />)

export default function Chip3D() {
  const escena = useRef(null)

  const inclinar = (ev) => {
    const r = escena.current.getBoundingClientRect()
    const x = (ev.clientX - r.left) / r.width - 0.5
    const y = (ev.clientY - r.top) / r.height - 0.5
    escena.current.style.setProperty('--ix', `${(-y * 16).toFixed(1)}deg`)
    escena.current.style.setProperty('--iz', `${(x * 22).toFixed(1)}deg`)
  }
  const soltar = () => {
    escena.current.style.setProperty('--ix', '0deg')
    escena.current.style.setProperty('--iz', '0deg')
  }

  return (
    <div className="chip3d-escena" ref={escena} onMouseMove={inclinar} onMouseLeave={soltar} aria-hidden="true">
      <div className="chip3d-aura" />
      <div className="chip3d-sombra" />
      <div className="chip3d-flota">
      <div className="chip3d">
        {/* Tarjeta (PCB) */}
        {capas(4, 'pcb-capa')}
        <div className="pcb-cara">
          <svg viewBox="0 0 320 320">
            <defs>
              <radialGradient id="pcb-luz">
                <stop offset="0" stopColor="#fff" stopOpacity=".9" />
                <stop offset="1" stopColor="#fff" stopOpacity="0" />
              </radialGradient>
            </defs>
            <circle cx="160" cy="160" r="150" fill="url(#pcb-luz)" className="pcb-latido" />
            {PISTAS.map((d, i) => (
              <g key={d}>
                <path d={d} className="pcb-pista" />
                <circle cx={d.split(' ')[0].slice(1)} cy={d.split(' ')[1]} r="4.5" className="pcb-via" />
                <circle r="3.6" fill={COLORES[i % COLORES.length]} className="pcb-dato">
                  <animateMotion dur={`${1.6 + (i % 5) * 0.25}s`} begin={`${(i * 0.17) % 2}s`} repeatCount="indefinite" path={d} />
                </circle>
              </g>
            ))}
            {[[22, 22], [278, 22], [22, 278], [278, 278]].map(([x, y]) => (
              <g key={`${x}${y}`} className="pcb-smd">
                <rect x={x} y={y} width="20" height="10" rx="2" fill="#f2e6c9" />
                <rect x={x} y={y} width="5" height="10" rx="1.5" fill="#c9ced9" />
                <rect x={x + 15} y={y} width="5" height="10" rx="1.5" fill="#c9ced9" />
              </g>
            ))}
          </svg>
        </div>

        {/* Sustrato con contactos dorados */}
        <div className="sustrato">
          {capas(3, 'sustrato-capa')}
          <div className="sustrato-cara">
            <svg viewBox="0 0 200 200">
              {Array.from({ length: 9 }, (_, i) => 32 + i * 17).map((p) => (
                <g key={p} fill="#ffd36b">
                  <rect x={p - 3} y="8" width="6" height="16" rx="2" />
                  <rect x={p - 3} y="176" width="6" height="16" rx="2" />
                  <rect x="8" y={p - 3} width="16" height="6" rx="2" />
                  <rect x="176" y={p - 3} width="16" height="6" rx="2" />
                </g>
              ))}
              {[[30, 30], [158, 30], [30, 162], [158, 162]].map(([x, y]) => (
                <rect key={`${x}${y}`} x={x} y={y} width="12" height="8" rx="2" fill="#e9edf5" />
              ))}
            </svg>
          </div>

          {/* Tapa metálica (IHS) */}
          <div className="ihs">
            {capas(8, 'ihs-capa')}
            <div className="ihs-cara">
              <span className="ihs-pin1" />
              <strong>SILICIO</strong>
              <span>C-1 · 8 núcleos</span>
              <small>MX · 2026</small>
            </div>
          </div>
        </div>
      </div>
      </div>
    </div>
  )
}
