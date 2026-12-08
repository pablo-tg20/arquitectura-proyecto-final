// App.jsx: enrutado por hash (#/componentes, ...), barra superior y barra inferior en celular

import { useEffect, useState } from 'react'
import { MODULOS } from './modulos'
import Icono from './ui/Icono'
import Inicio from './vistas/Inicio'
import Componentes from './vistas/Componentes'
import Chipset from './vistas/Chipset'
import Aplicaciones from './vistas/Aplicaciones'
import Ambientes from './vistas/Ambientes'
import Evaluacion from './vistas/Evaluacion'

const VISTAS = { '': Inicio, componentes: Componentes, chipset: Chipset, aplicaciones: Aplicaciones, ambientes: Ambientes, evaluacion: Evaluacion }

const rutaActual = () => {
  const ruta = window.location.hash.replace(/^#\/?/, '')
  return ruta in VISTAS ? ruta : ''
}

function Barra({ ruta }) {
  return (
    <header className="barra">
      <a className="marca" href="#/" aria-label="Silicio, ir al inicio">
        <img src="/logo.svg" alt="" width="36" height="36" />
        <span>
          <strong>Silicio</strong>
          <small>Laboratorio de hardware</small>
        </span>
      </a>
      <nav className="pestanas" aria-label="Módulos">
        <a href="#/" className={`pestana ${ruta === '' ? 'activa' : ''}`} style={{ '--modulo': 'var(--tinta)' }} aria-current={ruta === '' ? 'page' : undefined}>
          <Icono nombre="inicio" tamano={17} /> Inicio
        </a>
        {MODULOS.map((m) => (
          <a
            key={m.ruta}
            href={`#/${m.ruta}`}
            className={`pestana ${ruta === m.ruta ? 'activa' : ''}`}
            style={{ '--modulo': `var(--${m.color}-fuerte)` }}
            aria-current={ruta === m.ruta ? 'page' : undefined}
          >
            <Icono nombre={m.icono} tamano={17} /> {m.nombre}
          </a>
        ))}
      </nav>
    </header>
  )
}

function BarraMovil({ ruta }) {
  return (
    <nav className="barra-movil" aria-label="Módulos">
      <a href="#/" className={ruta === '' ? 'activa' : ''} style={{ '--modulo': 'var(--tinta)' }}>
        <Icono nombre="inicio" tamano={21} />
        <span>Inicio</span>
      </a>
      {MODULOS.map((m) => (
        <a key={m.ruta} href={`#/${m.ruta}`} className={ruta === m.ruta ? 'activa' : ''} style={{ '--modulo': `var(--${m.color}-fuerte)` }}>
          <Icono nombre={m.icono} tamano={21} />
          <span>{m.corto}</span>
        </a>
      ))}
    </nav>
  )
}

export default function App() {
  const [ruta, setRuta] = useState(rutaActual)

  useEffect(() => {
    const alCambiar = () => {
      setRuta(rutaActual())
      window.scrollTo({ top: 0 })
    }
    window.addEventListener('hashchange', alCambiar)
    return () => window.removeEventListener('hashchange', alCambiar)
  }, [])

  // Guarda qué módulos ya visitaste (se usa en el reporte final)
  useEffect(() => {
    if (!ruta) return
    try {
      const vistos = new Set(JSON.parse(localStorage.getItem('silicio-visitados') || '[]'))
      vistos.add(ruta)
      localStorage.setItem('silicio-visitados', JSON.stringify([...vistos]))
    } catch { /* sin almacenamiento: no pasa nada */ }
  }, [ruta])

  const Vista = VISTAS[ruta]
  const color = MODULOS.find((m) => m.ruta === ruta)?.color || 'menta'
  return (
    <>
      <Barra ruta={ruta} />
      <main className="contenido" key={ruta} style={{ '--modulo': `var(--${color}-fuerte)`, '--modulo-suave': `var(--${color}-suave)` }}>
        <Vista />
      </main>
      <BarraMovil ruta={ruta} />
    </>
  )
}
