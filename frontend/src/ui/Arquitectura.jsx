// Arquitectura.jsx: explica con dibujos sencillos cómo se clasifica la arquitectura de un aparato
// (juego de instrucciones, organización de memoria, Flynn, integración y ancho de palabra)
// y permite comparar los cinco aparatos lado a lado.

import { useState } from 'react'
import Icono from './Icono'

const ASPECTOS = [
  { id: 'isa', titulo: 'Juego de instrucciones', pregunta: '¿Qué tan complejas son sus órdenes?' },
  { id: 'memoria', titulo: 'Organización de memoria', pregunta: '¿Dónde guarda programas y datos?' },
  { id: 'flynn', titulo: 'Taxonomía de Flynn', pregunta: '¿Cuántas cosas hace a la vez?' },
  { id: 'integracion', titulo: 'Integración', pregunta: '¿Piezas separadas o todo en un chip?' },
  { id: 'bits', titulo: 'Ancho de palabra', pregunta: '¿Qué tan grandes son los datos que maneja?' },
]

function Opcion({ elegida, titulo, children, texto }) {
  return (
    <div className={`arq-opcion ${elegida ? 'elegida' : ''}`}>
      {elegida && <span className="arq-sello"><Icono nombre="check" tamano={13} grosor={3} /> Este aparato</span>}
      <div className="arq-dibujo">{children}</div>
      <strong>{titulo}</strong>
      <p>{texto}</p>
    </div>
  )
}

const Caja = ({ x, y, w, h, texto, c = '#1e66d0', suave = '#e2f0ff', letra }) => (
  <g>
    <rect x={x} y={y} width={w} height={h} rx="8" fill={suave} stroke={c} strokeWidth="2" />
    <text x={x + w / 2} y={y + h / 2 + 4} textAnchor="middle" className="arq-texto" fill={c} style={letra ? { fontSize: letra } : undefined}>{texto}</text>
  </g>
)

function Isa({ a }) {
  return (
    <div className="arq-opciones">
      <Opcion elegida={a.isa === 'CISC'} titulo="CISC" texto="Pocas instrucciones grandes que hacen mucho cada una. Así trabajan los procesadores x86-64 (Intel y AMD).">
        <svg viewBox="0 0 220 90">
          <Caja x={20} y={28} w={180} h={34} texto="SUMAR desde la memoria" c="#db4a26" suave="#ffe8e0" />
        </svg>
      </Opcion>
      <Opcion elegida={a.isa === 'RISC'} titulo="RISC" texto="Muchas instrucciones pequeñas y rápidas. Gastan menos energía; así trabajan los chips ARM.">
        <svg viewBox="0 0 220 90">
          <Caja x={4} y={28} w={66} h={34} texto="CARGAR" c="#0b8a7c" suave="#dcfaf5" letra={10.5} />
          <Caja x={77} y={28} w={66} h={34} texto="SUMAR" c="#0b8a7c" suave="#dcfaf5" letra={10.5} />
          <Caja x={150} y={28} w={66} h={34} texto="GUARDAR" c="#0b8a7c" suave="#dcfaf5" letra={10.5} />
        </svg>
      </Opcion>
    </div>
  )
}

function Memoria({ a }) {
  return (
    <div className="arq-opciones tres">
      <Opcion elegida={a.memoria_tipo === 'von_neumann'} titulo="Von Neumann" texto="Programas y datos comparten la misma memoria y el mismo camino. Por dentro, la caché L1 sí se separa.">
        <svg viewBox="0 0 220 100">
          <Caja x={20} y={34} w={60} h={32} texto="CPU" />
          <path d="M80 50h44" stroke="#575c7d" strokeWidth="3" />
          <Caja x={124} y={22} w={88} h={56} texto="Prog. + datos" c="#6a47e0" suave="#efe9ff" />
        </svg>
      </Opcion>
      <Opcion elegida={a.memoria_tipo === 'harvard'} titulo="Harvard" texto="Dos memorias y dos caminos: uno para instrucciones y otro para datos. Común en microcontroladores.">
        <svg viewBox="0 0 220 100">
          <Caja x={20} y={34} w={60} h={32} texto="CPU" />
          <path d="M80 42h50M80 58h50" stroke="#575c7d" strokeWidth="3" />
          <Caja x={130} y={10} w={76} h={36} texto="Programa" c="#6a47e0" suave="#efe9ff" />
          <Caja x={130} y={54} w={76} h={36} texto="Datos" c="#db4a26" suave="#ffe8e0" />
        </svg>
      </Opcion>
      <Opcion elegida={a.memoria_tipo === 'unificada'} titulo="Memoria unificada" texto="CPU y gráficos usan la misma RAM sin copiar datos de un lado a otro. Típico de SoC y consolas.">
        <svg viewBox="0 0 220 100">
          <Caja x={14} y={12} w={60} h={30} texto="CPU" />
          <Caja x={14} y={58} w={60} h={30} texto="GPU" c="#a96d00" suave="#fff3d1" />
          <path d="M74 27h34v46h-34M108 50h16" stroke="#575c7d" strokeWidth="3" fill="none" />
          <Caja x={124} y={30} w={88} h={40} texto="RAM común" c="#6a47e0" suave="#efe9ff" />
        </svg>
      </Opcion>
    </div>
  )
}

function Flynn({ a }) {
  const celdas = [
    ['SISD', 'Una instrucción, un dato', 'Procesadores antiguos de un núcleo'],
    ['SIMD', 'Una instrucción, muchos datos', 'GPU y extensiones como AVX o NEON'],
    ['MISD', 'Muchas instrucciones, un dato', 'Casi no se usa (sistemas tolerantes a fallas)'],
    ['MIMD', 'Muchas instrucciones, muchos datos', 'Procesadores de varios núcleos'],
  ]
  return (
    <div className="flynn">
      {celdas.map(([id, nombre, ejemplo]) => {
        const elegida = a.flynn.startsWith(id)
        const tambien = !elegida && a.flynn.includes(id)
        return (
          <div key={id} className={`flynn-celda ${elegida ? 'elegida' : ''} ${tambien ? 'tambien' : ''}`}>
            <strong>{id}</strong>
            <span>{nombre}</span>
            <small>{ejemplo}</small>
            {elegida && <span className="arq-sello"><Icono nombre="check" tamano={13} grosor={3} /> Este aparato</span>}
            {tambien && <span className="arq-sello suave">También (en su GPU o unidades vectoriales)</span>}
          </div>
        )
      })}
    </div>
  )
}

function Integracion({ a }) {
  return (
    <div className="arq-opciones tres">
      <Opcion elegida={a.integracion_tipo === 'separadas'} titulo="Piezas separadas" texto="CPU, GPU, RAM y chipset son chips distintos sobre la tarjeta madre. Se pueden cambiar o ampliar.">
        <svg viewBox="0 0 220 100">
          <rect x="10" y="8" width="200" height="84" rx="12" fill="#f4f5fb" stroke="#d6d8e8" strokeWidth="2" />
          <Caja x={22} y={20} w={52} h={28} texto="CPU" />
          <Caja x={86} y={20} w={52} h={28} texto="GPU" c="#a96d00" suave="#fff3d1" />
          <Caja x={150} y={20} w={48} h={28} texto="RAM" c="#6a47e0" suave="#efe9ff" />
          <Caja x={22} y={56} w={80} h={26} texto="Chipset" c="#cf2f7c" suave="#ffe5f1" />
        </svg>
      </Opcion>
      <Opcion elegida={a.integracion_tipo === 'parcial'} titulo="Parcialmente integrado" texto="El procesador ya trae los gráficos y parte del chipset, pero la RAM y el disco se pueden cambiar.">
        <svg viewBox="0 0 220 100">
          <rect x="10" y="8" width="200" height="84" rx="12" fill="#f4f5fb" stroke="#d6d8e8" strokeWidth="2" />
          <rect x="22" y="18" width="110" height="64" rx="10" fill="#e2f0ff" stroke="#1e66d0" strokeWidth="2" />
          <text x="77" y="44" textAnchor="middle" className="arq-texto" fill="#1e66d0">CPU + gráficos</text>
          <text x="77" y="62" textAnchor="middle" className="arq-texto" fill="#1e66d0">+ controladores</text>
          <Caja x={146} y={30} w={52} h={36} texto="RAM" c="#6a47e0" suave="#efe9ff" />
        </svg>
      </Opcion>
      <Opcion elegida={a.integracion_tipo === 'soc'} titulo="SoC / APU" texto="Todo en un solo chip: menos espacio y menos consumo, pero no se puede ampliar nada.">
        <svg viewBox="0 0 220 100">
          <rect x="40" y="6" width="140" height="88" rx="16" fill="#dcfaf5" stroke="#0b8a7c" strokeWidth="2.5" />
          <Caja x={52} y={16} w={54} h={30} texto="CPU" />
          <Caja x={114} y={16} w={54} h={30} texto="GPU" c="#a96d00" suave="#fff3d1" />
          <Caja x={52} y={54} w={116} h={30} texto="RAM + controladores" c="#6a47e0" suave="#efe9ff" />
        </svg>
      </Opcion>
    </div>
  )
}

function Bits({ a }) {
  const filas = [
    [8, 'Microcontroladores sencillos', 'Números hasta 255 por operación'],
    [32, 'Computadoras de los años 2000', 'Hasta 4 GB de RAM'],
    [64, 'Computadoras, celulares y consolas actuales', 'Teóricamente millones de GB de RAM'],
  ]
  return (
    <div className="bits">
      {filas.map(([b, uso, limite]) => (
        <div key={b} className={`bits-fila ${a.bits === b ? 'elegida' : ''}`}>
          <span className="bits-num">{b} bits</span>
          <span className="bits-barra"><i style={{ width: `${(b / 64) * 100}%` }} /></span>
          <span className="bits-texto"><strong>{uso}</strong><small>{limite}</small></span>
          {a.bits === b && <span className="arq-sello"><Icono nombre="check" tamano={13} grosor={3} /> Este aparato</span>}
        </div>
      ))}
    </div>
  )
}

const PANEL = { isa: Isa, memoria: Memoria, flynn: Flynn, integracion: Integracion, bits: Bits }

export function ExplicaArquitectura({ a, nombre }) {
  const [aspecto, setAspecto] = useState('isa')
  const Panel = PANEL[aspecto]
  const resumen = {
    isa: `${nombre} usa un procesador ${a.familia}, de tipo ${a.isa}.`,
    memoria: `${nombre}: ${a.memoria}.`,
    flynn: `${nombre}: ${a.flynn}.`,
    integracion: `${nombre}: ${a.integracion}.`,
    bits: `${nombre} trabaja con palabras de ${a.bits} bits.`,
  }[aspecto]
  return (
    <div className="explica-arq">
      <div className="arq-pestanas" role="tablist" aria-label="Aspecto de la arquitectura">
        {ASPECTOS.map((x, i) => (
          <button key={x.id} role="tab" aria-selected={aspecto === x.id} className={aspecto === x.id ? 'activa' : ''} onClick={() => setAspecto(x.id)}>
            <span className="arq-num">{i + 1}</span>
            <span>
              <strong>{x.titulo}</strong>
              <small>{x.pregunta}</small>
            </span>
          </button>
        ))}
      </div>
      <div className="arq-panel" key={aspecto}>
        <p className="arq-resumen"><Icono nombre="info" tamano={17} /> {resumen}</p>
        <Panel a={a} />
      </div>
    </div>
  )
}

export function ComparaArquitecturas({ aparatos, actual }) {
  return (
    <div className="tabla-desplazable">
      <table className="compara-arq">
        <thead>
          <tr>
            <th>Aparato</th><th>Familia</th><th>Instrucciones</th><th>Memoria</th><th>Integración</th><th>Palabra</th>
          </tr>
        </thead>
        <tbody>
          {aparatos.map((x) => (
            <tr key={x.id} className={x.id === actual ? 'actual' : ''}>
              <th scope="row">{x.nombre}</th>
              <td data-label="Familia">{x.familia}</td>
              <td data-label="Instrucciones"><span className={`pildora ${x.isa === 'RISC' ? 'pildora-menta' : 'pildora-coral'}`}>{x.isa}</span></td>
              <td data-label="Memoria">{{ von_neumann: 'Von Neumann', unificada: 'Unificada', harvard: 'Harvard' }[x.memoria_tipo]}</td>
              <td data-label="Integración">{{ separadas: 'Piezas separadas', parcial: 'Parcial', soc: 'SoC / APU' }[x.integracion_tipo]}</td>
              <td data-label="Palabra">{x.bits} bits</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
