// Capas.jsx: vista explosionada de la computadora. Cada capa flota sobre la anterior en perspectiva:
// energía → tarjeta madre → CPU y caché → memoria y almacenamiento → gráficos → entrada/salida.
// Tocar una pieza la levanta y dibuja arcos hacia las piezas con las que se comunica.

import { useEffect, useState } from 'react'

// Proyección dimétrica: x a lo largo de la capa (0–10), y a lo hondo (0–4), z = altura en px
const A = 22.5
const B = 7.8
const CX = 250
const ARRIBA = 46
const SEPARACION = 96
const ANCHO = 10
const FONDO = 4


// En celular se recorta el margen izquierdo (ahí solo quedan los números de capa) para que el dibujo se vea más grande
const CONSULTA_MOVIL = '(max-width: 760px)'
function useMovil() {
  const [movil, setMovil] = useState(() => typeof window !== 'undefined' && window.matchMedia(CONSULTA_MOVIL).matches)
  useEffect(() => {
    const mq = window.matchMedia(CONSULTA_MOVIL)
    const cambiar = () => setMovil(mq.matches)
    mq.addEventListener('change', cambiar)
    return () => mq.removeEventListener('change', cambiar)
  }, [])
  return movil
}

export const CAPAS = [
  { id: 'energia', nombre: 'Energía' },
  { id: 'placa', nombre: 'Tarjeta madre' },
  { id: 'proceso', nombre: 'CPU y caché' },
  { id: 'memoria', nombre: 'Memoria y discos' },
  { id: 'graficos', nombre: 'Gráficos' },
  { id: 'es', nombre: 'Entrada / salida' },
]

// Bloques de cada pieza: [capa, x0, y0, x1, y1, elevación base, altura]
const BLOQUES = {
  fuente: [[0, 1, 0.8, 5, 3.2, 0, 16]],
  chipset: [[1, 6.6, 1, 8.6, 3, 0, 10]],
  cpu: [[2, 3, 0.6, 7, 3.4, 0, 12]],
  cache: [[2, 4.3, 1.4, 5.7, 2.6, 12, 7]],
  ram: [0.6, 1.3, 2.0, 2.7].map((x) => [3, x, 0.5, x + 0.45, 3.5, 0, 24]),
  ssd: [[3, 4.1, 1.2, 6.9, 2.4, 0, 5]],
  hdd: [[3, 7.6, 0.8, 9.6, 3.2, 0, 16]],
  gpu: [[4, 1.5, 1, 8.5, 3, 0, 16]],
  teclado: [[5, 0.6, 1.6, 4, 3.4, 0, 6]],
  monitor: [[5, 4.8, 1.4, 7.2, 1.8, 0, 44]],
  red: [[5, 7.9, 1.1, 9.4, 2.9, 0, 9]],
}

const ETIQUETAS = {
  fuente: 'Energía', chipset: 'Chipset', cpu: 'CPU', cache: 'Caché', ram: 'RAM', ssd: 'SSD',
  hdd: 'Extra', gpu: 'Gráficos', teclado: 'Entrada', monitor: 'Salida', red: 'Red',
}

// Dónde va el nombre de algunas piezas (para que no lo tape otra pieza)
const POS_ETIQUETA = { cpu: [3.2, 3.4, 12, 'start'], ram: [1.6, 0.4, 34, 'middle'] }

const base = (capa) => ARRIBA + (CAPAS.length - 1 - capa) * SEPARACION
// Punto de enganche de los arcos: orilla derecha de la cara superior (no tapa el nombre)
function enganche(id) {
  const bloques = BLOQUES[id]
  if (!bloques) return P(1, ANCHO, FONDO / 2, 0)
  const [capa, , y0, , y1, z, h] = bloques[0]
  const x1 = Math.max(...bloques.map((b) => b[3]))
  return P(capa, x1, (y0 + y1) / 2, z + h)
}

const P = (capa, x, y, z = 0) => [CX + (x - y) * A, base(capa) + (x + y) * B - z]
const puntos = (lista) => lista.map((p) => p.map((n) => n.toFixed(1)).join(',')).join(' ')

function caras(capa, x0, y0, x1, y1, z, h) {
  const t = z + h
  return {
    arriba: [P(capa, x0, y0, t), P(capa, x1, y0, t), P(capa, x1, y1, t), P(capa, x0, y1, t)],
    frente: [P(capa, x0, y1, t), P(capa, x1, y1, t), P(capa, x1, y1, z), P(capa, x0, y1, z)],
    lado: [P(capa, x1, y0, t), P(capa, x1, y1, t), P(capa, x1, y1, z), P(capa, x1, y0, z)],
  }
}

// Punto donde nacen y llegan los arcos: centro de la cara superior
function centro(id) {
  const bloques = BLOQUES[id]
  if (!bloques) return P(1, ANCHO / 2, FONDO / 2, 0)
  const [capa, , y0, , y1, z, h] = bloques[0]
  const x0 = Math.min(...bloques.map((b) => b[1]))
  const x1 = Math.max(...bloques.map((b) => b[3]))
  return P(capa, (x0 + x1) / 2, (y0 + y1) / 2, z + h)
}

function Bloque({ capa, x0, y0, x1, y1, z, h, id }) {
  const c = caras(capa, x0, y0, x1, y1, z, h)
  return (
    <>
      <polygon points={puntos(c.frente)} className="cara-frente" />
      <polygon points={puntos(c.lado)} className="cara-lado" />
      <polygon points={puntos(c.arriba)} className="cara-arriba" />
      {id === 'gpu' &&
        [3.3, 6.7].map((x) => {
          const [cx, cy] = P(capa, x, 2, z + h)
          return <ellipse key={x} cx={cx} cy={cy} rx="17" ry="6" className="ventilador" />
        })}
      {id === 'monitor' && (() => {
        const [tl, tr, br, bl] = c.frente
        const marco = [[tl[0] + 3, tl[1] + 4], [tr[0] - 3, tr[1] + 4], [br[0] - 3, br[1] - 4], [bl[0] + 3, bl[1] - 4]]
        return <polygon points={puntos(marco)} className="pantalla" />
      })()}
      {id === 'red' && (() => {
        const [ax, ay] = P(capa, 9, 1.6, z + h)
        return <path d={`M${ax} ${ay} v-20`} className="antena" />
      })()}
    </>
  )
}

export default function Capas({ seleccion, relaciones, categorias, coincidencias, ausentes = [], alElegir }) {
  const movil = useMovil()
  const faltan = new Set(ausentes)
  const vecinos = new Set(relaciones[seleccion] || [])
  const todasRelacionadas = seleccion === 'placa'

  const estado = (id) => {
    if (seleccion) {
      if (id === seleccion) return 'elegida'
      if (todasRelacionadas || vecinos.has(id)) return 'vecina'
      return 'tenue'
    }
    return coincidencias && !coincidencias.has(id) ? 'tenue' : 'normal'
  }
  const color = (id) => ({ '--c': `var(--cat-${categorias[id] || 'placa'})`, '--c-suave': `var(--cat-${categorias[id] || 'placa'}-suave)` })
  const accionar = (id) => ({
    onClick: (e) => {
      e.stopPropagation()
      alElegir(id)
    },
    onKeyDown: (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault()
        alElegir(id)
      }
    },
    role: 'button',
    tabIndex: 0,
    'aria-pressed': seleccion === id,
  })

  const destinos = seleccion ? (todasRelacionadas ? relaciones.placa || [] : [...vecinos]) : []
  const origen = seleccion ? enganche(seleccion) : null

  return (
    <svg className={`capas ${seleccion ? 'con-seleccion' : ''}`} viewBox={movil ? "100 0 400 660" : "0 0 600 660"} role="group" aria-label="Vista en capas de la computadora. Elige una pieza para ver su ficha.">
      {/* Guías verticales de la explosión */}
      <g className="guias" aria-hidden="true">
        {[[0, 0], [ANCHO, 0], [ANCHO, FONDO], [0, FONDO]].map(([x, y]) => {
          const [ax, ay] = P(CAPAS.length - 1, x, y)
          const [bx, by] = P(0, x, y)
          return <line key={`${x}-${y}`} x1={ax} y1={ay} x2={bx} y2={by} />
        })}
      </g>

      {CAPAS.map((capa, i) => {
        const placa = caras(i, 0, 0, ANCHO, FONDO, -6, 6)
        const [lx, ly] = P(i, 0, FONDO)
        const piezas = Object.entries(BLOQUES).filter(([, b]) => b[0][0] === i)
        const esPlaca = i === 1
        return (
          <g key={capa.id} className={`capa capa-${capa.id}`}>
            <g
              className={`lamina ${esPlaca ? `pieza pieza-${estado('placa')}` : ''}`}
              style={esPlaca ? color('placa') : undefined}
              {...(esPlaca ? { ...accionar('placa'), 'aria-label': 'Tarjeta madre' } : {})}
            >
              <polygon points={puntos(placa.frente)} className="lamina-frente" />
              <polygon points={puntos(placa.lado)} className="lamina-lado" />
              <polygon points={puntos(placa.arriba)} className="lamina-arriba" />
              {esPlaca &&
                [1.2, 2.2, 3.2].map((y) => {
                  const [ax, ay] = P(i, 0.6, y)
                  const [bx, by] = P(i, 6.2, y)
                  return <line key={y} x1={ax} y1={ay} x2={bx} y2={by} className="pista-placa" />
                })}
            </g>
            <text x={lx - 18} y={ly + 4} className="capa-nombre" textAnchor="end">
              <tspan className="capa-num">{i + 1}</tspan> {capa.nombre}
            </text>
            <line x1={lx - 12} y1={ly} x2={lx - 2} y2={ly} className="capa-guia" />

            {piezas
              .sort(([, a], [, b]) => a[0][1] + a[0][2] - (b[0][1] + b[0][2]))
              .map(([id, bloques]) => {
                const [cx, cy] = centro(id)
                const pos = POS_ETIQUETA[id]
                const [tx, ty] = pos ? P(bloques[0][0], pos[0], pos[1], pos[2]) : [cx, id === 'monitor' ? cy + 26 : cy + 4]
                if (faltan.has(id)) {
                  return (
                    <g key={id} className="pieza-ausente" aria-label={`${ETIQUETAS[id]}: este aparato no la tiene`}>
                      {bloques.map(([c, x0, y0, x1, y1, z]) => (
                        <polygon key={x0} points={puntos(caras(c, x0, y0, x1, y1, z, 0).arriba)} />
                      ))}
                      <text x={cx} y={cy + 4} className="pieza-nombre">Sin {ETIQUETAS[id].toLowerCase()}</text>
                    </g>
                  )
                }
                return (
                  <g key={id} className={`pieza pieza-${estado(id)}`} style={color(id)} {...accionar(id)} aria-label={ETIQUETAS[id]}>
                    <g className="pieza-cuerpo">
                      {bloques.map(([c, x0, y0, x1, y1, z, h], k) => (
                        <Bloque key={k} capa={c} x0={x0} y0={y0} x1={x1} y1={y1} z={z} h={h} id={id} />
                      ))}
                      <text x={pos ? tx + 6 : tx} y={pos ? ty - 3 : ty} className="pieza-nombre" textAnchor={pos ? pos[3] : 'middle'}>
                        {ETIQUETAS[id]}
                      </text>
                    </g>
                  </g>
                )
              })}
          </g>
        )
      })}

      {/* Arcos de comunicación */}
      {origen && (
        <g className="arcos" style={color(seleccion)} pointerEvents="none">
          {destinos.map((id) => {
            const [bx, by] = enganche(id)
            const [ax, ay] = origen
            const bomba = 60 + Math.abs(by - ay) * 0.35
            const lado = Math.max(ax, bx) + bomba
            return (
              <g key={id}>
                <path d={`M${ax} ${ay} C${lado} ${ay} ${lado} ${by} ${bx} ${by}`} className="arco" />
                <circle cx={bx} cy={by} r="4.5" className="arco-punto" />
              </g>
            )
          })}
          <circle cx={origen[0]} cy={origen[1]} r="6" className="arco-origen" />
        </g>
      )}
    </svg>
  )
}
