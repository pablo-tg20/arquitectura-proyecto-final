// Chipset.jsx · Módulo 2: diagrama interactivo de buses (chipset al centro) y simulación guiada del tráfico.
// La persona enciende actividades y pulsa «Simular»: la página baja al mapa y narra paso a paso
// cómo los datos llegan al chipset, se juntan en un solo enlace y suben al procesador.

import { useEffect, useRef, useState } from 'react'
import { api } from '../api'
import { ICONO_PIEZA } from '../modulos'
import { usePeticion } from '../usePeticion'
import { Aviso, Cabecera, ErrorCarga, Esqueleto } from '../ui/Estados'
import { Guia, SiguienteModulo } from '../ui/Guia'
import Icono from '../ui/Icono'

// ---------- Geometría del diagrama (lienzo de 1000 × 600) ----------
const ARRIBA = {
  cpu: { x: 500, y: 118, w: 240, h: 100 },
  gpu: { x: 215, y: 78, w: 170, h: 70 },
  monitor: { x: 215, y: 212, w: 170, h: 70 },
  ram: { x: 785, y: 78, w: 170, h: 70 },
  ssd: { x: 785, y: 212, w: 170, h: 70 },
}
const HUB = { x: 500, y: 345, r: 58 }
const ORDEN_ABAJO = ['m2', 'hdd', 'usb', 'red', 'audio', 'uefi']
const POS = { ...ARRIBA }
ORDEN_ABAJO.forEach((id, i) => {
  const t = Math.PI * (0.06 + i * 0.176)
  POS[id] = { x: Math.round(500 - 385 * Math.cos(t)), y: Math.round(372 + 172 * Math.sin(t)), w: 178, h: 64 }
})
POS.chipset = { x: HUB.x, y: HUB.y }

// Curvas Bézier de cada cable: [inicio, control 1, control 2, fin], siempre del nodo "a" al nodo "b"
const CABLES = {
  'cpu-gpu': [[380, 108], [340, 108], [345, 78], [300, 78]],
  'gpu-monitor': [[215, 113], [215, 150], [215, 140], [215, 177]],
  'cpu-ram': [[620, 108], [660, 108], [655, 78], [700, 78]],
  'cpu-ssd': [[620, 140], [660, 140], [655, 212], [700, 212]],
  'cpu-chipset': [[500, 168], [500, 230], [500, 230], [500, HUB.y - HUB.r]],
}
ORDEN_ABAJO.forEach((id) => {
  const p = POS[id]
  const ang = Math.atan2(p.y - HUB.y, p.x - HUB.x)
  const ini = [HUB.x + HUB.r * Math.cos(ang), HUB.y + HUB.r * Math.sin(ang)]
  const fin = [p.x, p.y - p.h / 2]
  CABLES[`chipset-${id}`] = [ini, [ini[0] + Math.cos(ang) * 80, ini[1] + Math.sin(ang) * 80], [fin[0], fin[1] - 70], fin]
})

const COLOR_CAT = { procesamiento: '#14c8b2', memoria: '#3d9bff', almacenamiento: '#ff7a59', graficos: '#ffc233', entrada_salida: '#9d7bff', placa: '#ff5fa8', energia: '#7ed957' }
const COLOR_NODO = { m2: '#1E66D0', usb: '#6A47E0', hdd: '#DB4A26', red: '#0B8A7C', audio: '#C98A00' }
const DURACION_PASO = 3200

const curva = ([a, b, c, d]) => `M${a[0]} ${a[1]} C${b[0]} ${b[1]} ${c[0]} ${c[1]} ${d[0]} ${d[1]}`
const invertir = ([a, b, c, d]) => [d, c, b, a]
const enMedio = ([a, b, c, d]) => [0, 1].map((k) => 0.125 * a[k] + 0.375 * b[k] + 0.375 * c[k] + 0.125 * d[k])
const grosor = (bw) => (bw == null ? 2.5 : 3 + 2.6 * Math.log10(1 + bw * 4))
const duracion = (bw) => (bw == null ? 0 : Math.max(0.9, 3.4 - Math.log10(1 + bw * 4)))
const gb = (n) => (n >= 0.01 ? `${n} GB/s` : 'casi nada')

// Arma los pasos de la narración a partir del resultado del servidor
function armarPasos(r, nombreNodo) {
  const nodos = [...new Set(r.actividades.map((a) => a.nodo))]
  const hacia = nodos.map((n) => ({ bus: `chipset-${n}`, invertido: true, color: COLOR_NODO[n] }))
  const frenadas = r.actividades.filter((a) => a.frenada)
  const colorSubida = r.saturado ? '#DB4A26' : '#1E66D0'
  return [
    {
      titulo: 'Arrancan las actividades', pista: 'Las tarjetas que brillan son los dispositivos que empezaron a trabajar.',
      texto: `Encendiste ${r.actividades.length} actividad(es). Cada una empieza a mover datos desde su dispositivo: ${r.actividades.map((a) => a.nombre.toLowerCase()).join('; ')}.`,
      activos: nodos, lineas: [], paquetes: [], pulso: nodos, medidor: 0,
    },
    {
      titulo: 'Cada controlador recibe sus datos', pista: 'Los puntos de colores que viajan por los cables son paquetes de datos; cada color es un controlador.',
      texto: `Los datos viajan por sus propios buses (${nodos.map((n) => nombreNodo[n]).join(', ')}) hasta el controlador correspondiente dentro del chipset.`,
      activos: [...nodos, 'chipset'], lineas: nodos.map((n) => `chipset-${n}`), paquetes: hacia, pulso: ['chipset'], medidor: 0,
    },
    {
      titulo: 'El chipset junta todo en un solo enlace', pista: 'Mira el tubo entre el chipset y la CPU: se llena con lo que piden todos.',
      texto: `Todo lo que llega se suma: ${r.total_pedido} GB/s en total. Pero el chipset solo tiene un enlace de ${r.enlace} GB/s para hablar con el procesador.`,
      activos: [...nodos, 'chipset'], lineas: ['cpu-chipset', ...nodos.map((n) => `chipset-${n}`)], paquetes: hacia, pulso: ['chipset'], medidor: r.uso_porcentaje,
    },
    r.saturado
      ? {
          titulo: '¡El enlace se llenó!', pista: 'El cable se pone rojo: no cabe todo y alguien tiene que esperar.',
          texto: `No cabe todo, así que el chipset reparte: lo que pide poco pasa completo y se frena lo que más pide (${frenadas.map((a) => `${a.nombre.toLowerCase()} recibe el ${a.porcentaje} %`).join('; ')}).`,
          activos: ['chipset', 'cpu'], lineas: ['cpu-chipset'], paquetes: [{ bus: 'cpu-chipset', invertido: true, color: colorSubida }], pulso: ['chipset'], medidor: 100, cuello: true,
        }
      : {
          titulo: 'Todo cabe en el enlace', pista: 'El tubo no se llena: queda espacio para más tráfico.',
          texto: `Se usa el ${r.uso_porcentaje} % del enlace. Como no se llena, cada actividad recibe todo lo que pide.`,
          activos: ['chipset', 'cpu'], lineas: ['cpu-chipset'], paquetes: [{ bus: 'cpu-chipset', invertido: true, color: colorSubida }], pulso: [], medidor: r.uso_porcentaje,
        },
    {
      titulo: 'Los datos llegan al procesador y a la RAM', pista: 'Los paquetes suben a la CPU y siguen por el bus de memoria, que es mucho más ancho.',
      texto: `Por el enlace suben ${Math.min(r.total_pedido, r.enlace).toFixed(2)} GB/s al procesador, que los deja en la RAM. Mientras tanto, ${r.directos.join(', ')} siguen trabajando por sus propias vías.`,
      activos: ['chipset', 'cpu', 'ram'], lineas: ['cpu-chipset', 'cpu-ram'],
      paquetes: [{ bus: 'cpu-chipset', invertido: true, color: colorSubida }, { bus: 'cpu-ram', invertido: false, color: colorSubida }], pulso: ['ram'], medidor: r.uso_porcentaje, cuello: r.saturado,
    },
  ]
}

function Mapa({ datos, elegida, enfocar, alElegir, fase }) {
  const [sobre, setSobre] = useState(null) // nodo bajo el mouse
  const [cableSobre, setCableSobre] = useState(null)
  const nodo = Object.fromEntries(datos.nodos.map((n) => [n.id, n]))
  const foco = fase ? null : sobre || (enfocar ? elegida : null)
  const vecinas = new Set(foco ? nodo[foco].lineas.map((l) => l.id) : [])
  const activos = new Set(fase?.activos || [])
  const vivas = new Set(fase?.lineas || [])
  const pulso = new Set(fase?.pulso || [])
  const enlace = datos.buses.find((b) => b.id === 'cpu-chipset')

  const cableResaltado = (b) => (fase ? vivas.has(b.id) : foco ? b.a === foco || b.b === foco : false)
  const cableApagado = (b) => (fase ? !vivas.has(b.id) : foco ? !(b.a === foco || b.b === foco) : false)
  const nodoApagado = (id) => (fase ? !activos.has(id) : foco ? id !== foco && !vecinas.has(id) : false)
  const elegir = (id) => !fase && alElegir(id === elegida ? null : id)
  const teclas = (id) => (ev) => (ev.key === 'Enter' || ev.key === ' ') && (ev.preventDefault(), elegir(id))

  return (
    <svg className="silicio-mapa" viewBox="0 0 1000 600" role="group" aria-label="Diagrama interactivo de buses de la computadora">
      <defs>
        {datos.buses.map((b) => {
          const [ini, , , fin] = CABLES[b.id]
          return (
            <linearGradient key={b.id} id={`g-${b.id}`} gradientUnits="userSpaceOnUse" x1={ini[0]} y1={ini[1]} x2={fin[0]} y2={fin[1]}>
              <stop offset="0" stopColor={COLOR_CAT[nodo[b.a].categoria]} />
              <stop offset="1" stopColor={COLOR_CAT[nodo[b.b].categoria]} />
            </linearGradient>
          )
        })}
        <radialGradient id="g-hub" cx="35%" cy="30%">
          <stop offset="0" stopColor="#ff8cc6" />
          <stop offset="1" stopColor="#8a5cff" />
        </radialGradient>
        <radialGradient id="g-aura">
          <stop offset="0" stopColor="#c08cff" stopOpacity=".45" />
          <stop offset="1" stopColor="#c08cff" stopOpacity="0" />
        </radialGradient>
        <filter id="f-brillo" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="5" /></filter>
      </defs>

      {/* Decoración de fondo */}
      <circle cx={HUB.x} cy={HUB.y} r="230" fill="url(#g-aura)" className="aura" />
      <circle cx={HUB.x} cy={HUB.y} r="150" fill="none" stroke="#b9a6ff" strokeOpacity=".35" strokeDasharray="2 12" strokeWidth="2" className="anillo-giro" />
      <circle cx={HUB.x} cy={HUB.y} r="205" fill="none" stroke="#8fd9ff" strokeOpacity=".3" strokeDasharray="1 16" strokeWidth="2" className="anillo-giro lento" />

      {/* Cables */}
      {datos.buses.map((b) => {
        const pts = CABLES[b.id]
        const d = curva(pts)
        const w = grosor(b.ancho_banda)
        const resaltado = cableResaltado(b)
        const cuello = b.id === 'cpu-chipset' && fase?.cuello
        return (
          <g key={b.id} className={`cable ${resaltado ? 'resaltado' : ''} ${cableApagado(b) ? 'apagado' : ''} ${cuello ? 'cuello' : ''} ${b.ancho_banda == null ? 'control' : ''}`}>
            {(resaltado || cableSobre === b.id) && <path d={d} stroke={cuello ? '#ff4d4d' : `url(#g-${b.id})`} strokeWidth={w + 8} className="cable-brillo" filter="url(#f-brillo)" />}
            <path d={d} strokeWidth={w + 6} className="cable-funda" />
            <path d={d} stroke={cuello ? '#ff5a3c' : `url(#g-${b.id})`} strokeWidth={w} className="cable-trazo" />
            <path d={d} strokeWidth="22" className="cable-zona" onMouseEnter={() => setCableSobre(b.id)} onMouseLeave={() => setCableSobre(null)} />
          </g>
        )
      })}

      {/* Flujo constante de datos (en reposo) */}
      {!fase && datos.buses.filter((b) => b.ancho_banda != null && !cableApagado(b)).map((b) => (
        <circle key={`f-${b.id}`} r={Math.min(3 + grosor(b.ancho_banda) / 3, 6)} className="particula-reposo">
          <animateMotion dur={`${duracion(b.ancho_banda)}s`} repeatCount="indefinite" path={curva(CABLES[b.id])} />
        </circle>
      ))}

      {/* Paquetes de la simulación */}
      {fase?.paquetes.map((p, i) =>
        [0, 0.33, 0.66].map((r) => (
          <g key={`${i}-${r}`}>
            <circle r="9" fill={p.color} opacity=".35" filter="url(#f-brillo)">
              <animateMotion dur="1.2s" begin={`${r}s`} repeatCount="indefinite" path={curva(p.invertido ? invertir(CABLES[p.bus]) : CABLES[p.bus])} />
            </circle>
            <circle r="6" fill={p.color} stroke="#fff" strokeWidth="2.5">
              <animateMotion dur="1.2s" begin={`${r}s`} repeatCount="indefinite" path={curva(p.invertido ? invertir(CABLES[p.bus]) : CABLES[p.bus])} />
            </circle>
          </g>
        )),
      )}

      {/* Etiquetas de velocidad en cada cable */}
      {datos.buses.filter((b) => b.id !== 'cpu-chipset').map((b) => {
        const [x, y] = enMedio(CABLES[b.id])
        const abierto = cableSobre === b.id
        const texto = abierto ? `${b.nombre}${b.ancho_banda ? ` · ${b.ancho_banda} GB/s` : ''}` : b.ancho_banda ? `${b.ancho_banda} GB/s` : b.nombre
        const ancho = texto.length * 6.6 + 18
        return (
          <g key={`e-${b.id}`} transform={`translate(${x} ${y})`} className={`cable-etiqueta ${abierto ? 'abierta' : ''} ${cableApagado(b) ? 'apagado' : ''}`} pointerEvents="none">
            <rect x={-ancho / 2} y="-11" width={ancho} height="22" rx="11" />
            <text y="4">{texto}</text>
          </g>
        )
      })}

      {/* Tubo del enlace chipset ↔ CPU */}
      <g transform="translate(500 228)" className={`tubo-enlace ${fase?.cuello ? 'lleno' : ''}`} pointerEvents="none">
        <rect x="-92" y="-17" width="184" height="34" rx="17" className="tubo-funda" />
        <rect x="-86" y="-11" width={172 * ((fase?.medidor || 0) / 100)} height="22" rx="11" className="tubo-relleno" />
        <text y="5">{fase ? `${fase.medidor}% del enlace` : `Enlace · ${enlace.ancho_banda} GB/s`}</text>
      </g>

      {/* Chipset: núcleo central */}
      <g
        className={`hub ${elegida === 'chipset' && !fase ? 'elegido' : ''} ${nodoApagado('chipset') ? 'apagado' : ''}`}
        onClick={() => elegir('chipset')} onKeyDown={teclas('chipset')} onMouseEnter={() => setSobre('chipset')} onMouseLeave={() => setSobre(null)}
        role="button" tabIndex={0} aria-label="Chipset" aria-pressed={elegida === 'chipset'}
      >
        {(pulso.has('chipset') || (!fase && true)) && <circle cx={HUB.x} cy={HUB.y} r={HUB.r} className={`hub-onda ${pulso.has('chipset') ? 'rapida' : ''}`} />}
        <circle cx={HUB.x} cy={HUB.y} r={HUB.r + 12} className="hub-anillo" />
        <circle cx={HUB.x} cy={HUB.y} r={HUB.r} fill="url(#g-hub)" className="hub-cuerpo" />
        <foreignObject x={HUB.x - HUB.r} y={HUB.y - HUB.r} width={HUB.r * 2} height={HUB.r * 2} pointerEvents="none">
          <div className="hub-texto">
            <Icono nombre="chipset" tamano={24} />
            <strong>Chipset</strong>
          </div>
        </foreignObject>
      </g>

      {/* Tarjetas de los demás nodos */}
      {Object.entries(POS).filter(([id]) => id !== 'chipset').map(([id, p]) => {
        const n = nodo[id]
        const linea = n.lineas.find((l) => l.id === 'chipset' || l.id === 'cpu' || l.id === 'gpu')
        const esCpu = id === 'cpu'
        return (
          <g
            key={id}
            className={`tarjeta-nodo ${esCpu ? 'es-cpu' : ''} ${foco === id ? 'enfocada' : ''} ${elegida === id && !fase ? 'elegida' : ''} ${fase && activos.has(id) ? 'activa' : ''} ${nodoApagado(id) ? 'apagado' : ''}`}
            onClick={() => elegir(id)} onKeyDown={teclas(id)} onMouseEnter={() => setSobre(id)} onMouseLeave={() => setSobre(null)}
            role="button" tabIndex={0} aria-label={n.nombre} aria-pressed={elegida === id}
            style={{ '--c': COLOR_CAT[n.categoria] }}
          >
            {pulso.has(id) && <rect x={p.x - p.w / 2} y={p.y - p.h / 2} width={p.w} height={p.h} rx="20" className="nodo-onda" />}
            <foreignObject x={p.x - p.w / 2 - 6} y={p.y - p.h / 2 - 6} width={p.w + 12} height={p.h + 12}>
              <div className="nodo-caja">
                <span className="nodo-icono"><Icono nombre={ICONO_PIEZA[id]} tamano={esCpu ? 26 : 20} /></span>
                <span className="nodo-textos">
                  <strong>{n.nombre}</strong>
                  <small>{esCpu ? 'Memoria y PCIe integrados' : linea ? linea.bus : ''}</small>
                </span>
              </div>
            </foreignObject>
          </g>
        )
      })}
    </svg>
  )
}

function Letrero({ datos, id, alElegir }) {
  const n = datos.nodos.find((x) => x.id === id)
  const esChipset = id === 'chipset'
  return (
    <div className="letrero" style={{ '--c': `var(--cat-${n.categoria})`, '--c-suave': `var(--cat-${n.categoria}-suave)` }}>
      <div className="letrero-cabeza">
        <Icono nombre={ICONO_PIEZA[n.id]} tamano={26} />
        <div>
          <span>{n.id === 'cpu' || n.id === 'chipset' ? 'Punto de conexión central' : 'Dispositivo'}</span>
          <h2>{n.nombre}</h2>
        </div>
      </div>
      <p>{n.funcion}</p>
      {esChipset ? (
        <>
          <h3>Controladores que lleva dentro</h3>
          <ul className="controladores">
            {datos.controladores.map((c) => (
              <li key={c.id}>
                <button className="enlace" onClick={() => alElegir(c.id)}>{c.nombre}</button>
                <small>{c.atiende}</small>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <>
          <h3>Líneas que pasan por aquí</h3>
          <ul className="lineas-estacion">
            {n.lineas.map((l) => (
              <li key={l.id}>
                <i className="muestra-cable" style={{ height: Math.max(3, grosor(l.ancho_banda) - 1) }} />
                <span><strong>{l.bus}</strong> hacia </span>
                <button className="enlace" onClick={() => alElegir(l.id)}>{l.nombre}</button>
              </li>
            ))}
          </ul>
        </>
      )}
      <p className="pista"><Icono nombre="info" tamano={15} /> Pasa el mouse por un cable para ver su nombre y toca otra tarjeta para leer qué hace.</p>
    </div>
  )
}

function Medidor({ uso, enlace, pedido, saturado }) {
  return (
    <div className="medidor-enlace">
      <div className="medidor-cabeza">
        <span>Enlace chipset ↔ CPU</span>
        <strong className={saturado ? 'lleno' : ''}>{uso}%</strong>
      </div>
      <div className="tubo" role="img" aria-label={`Uso del enlace: ${uso} por ciento`}>
        <i style={{ width: `${uso}%` }} className={saturado ? 'lleno' : ''} />
      </div>
      <div className="medidor-pie">
        <span>Se pide {pedido} GB/s</span>
        <span>Capacidad {enlace} GB/s</span>
      </div>
    </div>
  )
}

function Narracion({ r, pasos, paso, reproduciendo, alPausar, alIr, alRepetir }) {
  const final = paso >= pasos.length
  const p = pasos[Math.min(paso, pasos.length - 1)]
  return (
    <div className="narracion">
      <div className="narracion-progreso" aria-hidden="true">
        {pasos.map((_, i) => (
          <i key={i} className={i < paso ? 'hecho' : i === paso ? 'actual' : ''}>
            {i === paso && reproduciendo && <b style={{ animationDuration: `${DURACION_PASO}ms` }} />}
          </i>
        ))}
        <i className={final ? 'actual' : ''} />
      </div>
      {!final ? (
        <div key={paso} className="narracion-paso">
          <span className="narracion-num">Paso {paso + 1} de {pasos.length}</span>
          <h2>{p.titulo}</h2>
          <p>{p.texto}</p>
          {paso >= 2 && <Medidor uso={p.medidor} enlace={r.enlace} pedido={r.total_pedido} saturado={!!p.cuello} />}
          <p className="que-ves"><Icono nombre="info" tamano={16} /> <span><strong>En el mapa:</strong> {p.pista}</span></p>
        </div>
      ) : (
        <div className="narracion-paso">
          <span className="narracion-num">Resumen</span>
          <h2>¿Qué pasó?</h2>
          <Medidor uso={r.uso_porcentaje} enlace={r.enlace} pedido={r.total_pedido} saturado={r.saturado} />
          <Aviso tipo={r.saturado ? 'aviso' : 'exito'}>{r.mensaje}</Aviso>
          <table className="reparto">
            <thead>
              <tr><th>Actividad</th><th>Pide</th><th>Recibe</th></tr>
            </thead>
            <tbody>
              {r.actividades.map((a) => (
                <tr key={a.id} className={a.frenada ? 'frenada' : ''}>
                  <td><i style={{ background: COLOR_NODO[a.nodo] }} />{a.nombre}</td>
                  <td>{gb(a.pide)}</td>
                  <td>{gb(a.recibe)} {a.frenada && <span className="pildora pildora-coral">{a.porcentaje}%</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="directos"><Icono nombre="check" tamano={16} grosor={2.6} /> {r.directos.join(', ')} no se enteran: van directo al procesador.</p>
        </div>
      )}
      <div className="narracion-controles">
        <button className="boton-redondo" onClick={() => alIr(paso - 1)} disabled={paso === 0} aria-label="Paso anterior"><Icono nombre="atras" tamano={18} /></button>
        {!final && (
          <button className="boton-redondo grande" onClick={alPausar} aria-label={reproduciendo ? 'Pausar' : 'Reproducir'}>
            <Icono nombre={reproduciendo ? 'pausa' : 'play'} tamano={20} />
          </button>
        )}
        <button className="boton-redondo" onClick={() => alIr(paso + 1)} disabled={final} aria-label="Paso siguiente"><Icono nombre="flecha" tamano={18} /></button>
        <button className="boton boton-secundario" onClick={alRepetir}><Icono nombre="reiniciar" tamano={17} /> Repetir</button>
      </div>
    </div>
  )
}

// En pantallas angostas el mapa se desliza; al aparecer, se centra en el chipset (está a la mitad del dibujo)
function centrarMapa(el) {
  if (!el || el.dataset.centrado) return
  el.dataset.centrado = '1'
  requestAnimationFrame(() => {
    const sobra = el.scrollWidth - el.clientWidth
    if (sobra > 0) el.scrollLeft = sobra / 2
  })
}

export default function Chipset() {
  const { datos, cargando, error, recargar } = usePeticion(api.mapa)
  const [elegida, setElegida] = useState('chipset')
  const [tocoEstacion, setTocoEstacion] = useState(false)
  const [encendidas, setEncendidas] = useState([])
  const [simulacion, setSimulacion] = useState(null)
  const [paso, setPaso] = useState(0)
  const [reproduciendo, setReproduciendo] = useState(false)
  const [enviando, setEnviando] = useState(false)
  const [errorSim, setErrorSim] = useState(null)
  const [avisoVacio, setAvisoVacio] = useState(false)
  const escena = useRef(null)

  const pasos = simulacion?.pasos || []

  useEffect(() => {
    if (!reproduciendo) return
    if (paso >= pasos.length) {
      setReproduciendo(false)
      return
    }
    const id = setTimeout(() => setPaso((p) => p + 1), DURACION_PASO)
    return () => clearTimeout(id)
  }, [reproduciendo, paso, pasos.length])

  if (cargando) return <Esqueleto alto={460} />
  if (error) return <ErrorCarga error={error} alRepetir={recargar} />

  const nombreNodo = Object.fromEntries(datos.nodos.map((n) => [n.id, n.nombre]))
  const alternar = (id) => {
    setAvisoVacio(false)
    setEncendidas((e) => (e.includes(id) ? e.filter((x) => x !== id) : [...e, id]))
  }

  const simular = async () => {
    if (!encendidas.length) return setAvisoVacio(true)
    setEnviando(true)
    setErrorSim(null)
    try {
      const r = await api.trafico(encendidas)
      setSimulacion({ r, pasos: armarPasos(r, nombreNodo) })
      setPaso(0)
      setReproduciendo(true)
      setTimeout(() => escena.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60)
    } catch (e) {
      setErrorSim(e)
    } finally {
      setEnviando(false)
    }
  }

  const terminar = () => {
    setSimulacion(null)
    setReproduciendo(false)
  }

  const final = simulacion && paso >= pasos.length
  const actualGuia = simulacion ? (final ? 3 : 2) : encendidas.length ? 2 : tocoEstacion ? 1 : 0
  const fase = simulacion && !final ? pasos[paso] : simulacion && final ? { ...pasos[pasos.length - 1], paquetes: [] } : null

  return (
    <div className="vista">
      <Cabecera
        etiqueta="Módulo 2"
        titulo="Chipset y conexiones"
        texto="El chipset es el centro de conexiones de la tarjeta madre: todo lo que cuelga de él comparte un solo enlace con el procesador. Enciende varias tareas y mira qué pasa."
        color="cielo"
        icono="buses"
      />
      <Guia
        actual={actualGuia}
        pasos={[
          { titulo: 'Conoce el diagrama', texto: 'Pasa el mouse o toca las tarjetas y cables para ver qué hace cada pieza.' },
          { titulo: 'Enciende actividades', texto: 'Elige qué está haciendo la computadora al mismo tiempo.' },
          { titulo: 'Simula', texto: 'La página baja al mapa y te narra el viaje de los datos paso a paso.' },
          { titulo: 'Lee el resumen', texto: 'Mira cuánto se llenó el enlace y qué actividad se frenó.' },
        ]}
      />

      <section className="tarjeta actividades">
        <div className="actividades-cabeza">
          <div>
            <h2 className="tarjeta-titulo"><Icono nombre="rayo" /> ¿Qué está haciendo la computadora?</h2>
            <p className="texto-suave">Enciende una o varias actividades que pasan por el chipset y pulsa «Simular».</p>
          </div>
          <div className="fila-botones">
            {encendidas.length > 0 && (
              <button className="boton boton-secundario" onClick={() => setEncendidas([])}><Icono nombre="reiniciar" tamano={17} /> Apagar todo</button>
            )}
            <button className="boton boton-principal" onClick={simular} disabled={enviando} style={{ '--boton': 'var(--cielo-fuerte)' }}>
              <Icono nombre="play" tamano={18} /> {enviando ? 'Preparando…' : `Simular${encendidas.length ? ` (${encendidas.length})` : ''}`}
            </button>
          </div>
        </div>
        {avisoVacio && <Aviso tipo="error">Enciende al menos una actividad antes de simular.</Aviso>}
        {errorSim && <Aviso tipo="error">{errorSim.message}</Aviso>}
        <ul className="interruptores">
          {datos.actividades.map((a) => {
            const activa = encendidas.includes(a.id)
            return (
              <li key={a.id}>
                <label className={`interruptor-fila ${activa ? 'activa' : ''}`} style={{ '--hover': COLOR_NODO[a.nodo] }}>
                  <input type="checkbox" checked={activa} onChange={() => alternar(a.id)} />
                  <span className="perilla" aria-hidden="true" />
                  <span className="interruptor-texto">
                    <strong>{a.nombre}</strong>
                    <small><i style={{ background: COLOR_NODO[a.nodo] }} /> vía {nombreNodo[a.nodo]} · pide {gb(a.demanda)}</small>
                  </span>
                </label>
              </li>
            )
          })}
        </ul>
      </section>

      <section className="escena" ref={escena}>
        <div className="tarjeta mapa-tarjeta">
          <div className="mapa-desplazable" ref={centrarMapa}>
            <Mapa datos={datos} elegida={elegida} enfocar={tocoEstacion} alElegir={(id) => { setElegida(id); setTocoEstacion(true) }} fase={fase} />
          </div>
          <p className="solo-movil texto-suave centro">Desliza el mapa hacia los lados para verlo completo →</p>
          <div className="mapa-leyenda">
            <span><i className="muestra-cable" style={{ height: 11 }} /> Cable grueso = bus rápido</span>
            <span><i className="muestra-cable" style={{ height: 4 }} /> Cable delgado = bus lento</span>
            <span><i className="muestra-cable punteado" /> Solo señal o control</span>
            <span><i className="muestra-punto" /> Los puntos que viajan son datos</span>
          </div>
        </div>

        <aside className={`tarjeta panel-escena ${simulacion ? 'destello' : ''}`} aria-live="polite">
          {simulacion ? (
            <>
              <Narracion
                r={simulacion.r}
                pasos={pasos}
                paso={paso}
                reproduciendo={reproduciendo}
                alPausar={() => setReproduciendo((v) => !v)}
                alIr={(n) => { setReproduciendo(false); setPaso(Math.max(0, Math.min(n, pasos.length))) }}
                alRepetir={() => { setPaso(0); setReproduciendo(true) }}
              />
              <button className="enlace" onClick={terminar}><Icono nombre="equis" tamano={14} /> Salir de la simulación</button>
            </>
          ) : elegida ? (
            <Letrero datos={datos} id={elegida} alElegir={(id) => { setElegida(id); setTocoEstacion(true) }} />
          ) : (
            <p className="texto-suave">Toca una tarjeta del diagrama.</p>
          )}
        </aside>
      </section>

      <SiguienteModulo actual="chipset" />
    </div>
  )
}
