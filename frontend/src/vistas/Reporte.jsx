// Reporte.jsx · Reporte final del reto: celebración con confeti, puntaje animado, credencial,
// desglose por tema, logros, recorrido y lo que conviene repasar. Se puede imprimir o guardar como PDF.

import { useEffect, useRef, useState } from 'react'
import { MODULOS } from '../modulos'
import Icono from '../ui/Icono'
import Confeti from '../ui/Confeti'

const CONTENIDO = ['componentes', 'chipset', 'aplicaciones', 'ambientes']
const modulo = (ruta) => MODULOS.find((m) => m.ruta === ruta)

const leer = (clave, defecto) => {
  try { return JSON.parse(localStorage.getItem(clave)) ?? defecto } catch { return defecto }
}
const guardar = (clave, valor) => {
  try { localStorage.setItem(clave, JSON.stringify(valor)) } catch { /* sin almacenamiento */ }
}

function celebracion(p) {
  if (p >= 85) return { titulo: '¡Lo lograste!', emoji: '🏆' }
  if (p >= 60) return { titulo: '¡Muy bien hecho!', emoji: '🎉' }
  return { titulo: '¡Terminaste el reto!', emoji: '💪' }
}

// Número que sube de 0 al valor final
function useContador(final, ms = 1400) {
  const [n, setN] = useState(0)
  useEffect(() => {
    let cuadro
    const inicio = performance.now()
    const paso = (t) => {
      const k = Math.min(1, (t - inicio) / ms)
      setN(Math.round(final * (1 - Math.pow(1 - k, 3))))
      if (k < 1) cuadro = requestAnimationFrame(paso)
    }
    cuadro = requestAnimationFrame(paso)
    return () => cancelAnimationFrame(cuadro)
  }, [final, ms])
  return n
}

function AnilloPuntaje({ porcentaje }) {
  const n = useContador(porcentaje)
  const r = 76
  const largo = 2 * Math.PI * r
  return (
    <div className="anillo-puntaje">
      <svg viewBox="0 0 200 200">
        <defs>
          <linearGradient id="g-anillo" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#fff" />
            <stop offset="1" stopColor="#fff3b0" />
          </linearGradient>
        </defs>
        <circle cx="100" cy="100" r={r} className="anillo-fondo" />
        <circle cx="100" cy="100" r={r} className="anillo-valor" stroke="url(#g-anillo)" strokeDasharray={largo} strokeDashoffset={largo * (1 - n / 100)} transform="rotate(-90 100 100)" />
        {Array.from({ length: 24 }, (_, i) => (
          <circle key={i} cx={100 + 94 * Math.cos((i / 24) * 2 * Math.PI)} cy={100 + 94 * Math.sin((i / 24) * 2 * Math.PI)} r="2" className={i / 24 < n / 100 ? 'marca-on' : 'marca-off'} />
        ))}
      </svg>
      <div className="anillo-texto">
        <strong>{n}%</strong>
        <span>de aciertos</span>
      </div>
    </div>
  )
}

// Patrón de cuadritos tipo código, generado a partir del folio
function Patron({ semilla }) {
  let x = [...semilla].reduce((a, c) => a * 31 + c.charCodeAt(0), 7) >>> 0
  const celdas = []
  for (let i = 0; i < 49; i++) {
    x = (x * 1103515245 + 12345) >>> 0
    const fila = Math.floor(i / 7)
    const col = i % 7
    const esquina = (fila < 2 && col < 2) || (fila < 2 && col > 4) || (fila > 4 && col < 2)
    if (esquina || (x >> 16) % 2) celdas.push(<rect key={i} x={col * 6} y={fila * 6} width="5" height="5" rx="1.2" />)
  }
  return <svg viewBox="0 0 42 42" className="credencial-patron">{celdas}</svg>
}

function Credencial({ final }) {
  const tarjeta = useRef(null)
  const [nombre, setNombre] = useState(() => leer('silicio-nombre', ''))
  const [folio] = useState(() => `SIL-${Date.now().toString(36).toUpperCase().slice(-6)}`)
  const fecha = new Date().toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' })

  const mover = (ev) => {
    const r = tarjeta.current.getBoundingClientRect()
    const x = (ev.clientX - r.left) / r.width
    const y = (ev.clientY - r.top) / r.height
    tarjeta.current.style.setProperty('--rx', `${((0.5 - y) * 14).toFixed(1)}deg`)
    tarjeta.current.style.setProperty('--ry', `${((x - 0.5) * 18).toFixed(1)}deg`)
    tarjeta.current.style.setProperty('--mx', `${(x * 100).toFixed(0)}%`)
    tarjeta.current.style.setProperty('--my', `${(y * 100).toFixed(0)}%`)
  }
  const soltar = () => {
    tarjeta.current.style.setProperty('--rx', '0deg')
    tarjeta.current.style.setProperty('--ry', '0deg')
  }

  return (
    <section className="credencial-zona">
      <div className="credencial" ref={tarjeta} onMouseMove={mover} onMouseLeave={soltar}>
        <div className="credencial-holo" aria-hidden="true" />
        <div className="credencial-arriba">
          <img src="/logo.svg" alt="" width="34" height="34" />
          <span>
            <strong>Silicio</strong>
            <small>Credencial de laboratorio</small>
          </span>
          <b className="credencial-pct">{final.porcentaje}%</b>
        </div>
        <div className="credencial-nombre">{nombre.trim() || 'Tu nombre aquí'}</div>
        <div className="credencial-nivel"><Icono nombre="medalla" tamano={18} /> {final.nivel}</div>
        <div className="credencial-abajo">
          <dl>
            <div><dt>Folio</dt><dd>{folio}</dd></div>
            <div><dt>Fecha</dt><dd>{fecha}</dd></div>
            <div><dt>Puntos</dt><dd>{final.puntos} de {final.total}</dd></div>
          </dl>
          <Patron semilla={folio} />
        </div>
      </div>
      <label className="credencial-campo">
        <span>Escribe tu nombre para tu credencial</span>
        <input
          value={nombre}
          maxLength={32}
          placeholder="Por ejemplo: Paola Hernández"
          onChange={(e) => { setNombre(e.target.value); guardar('silicio-nombre', e.target.value) }}
        />
      </label>
    </section>
  )
}

export default function ReporteFinal({ final, datos, ronda, alOtraVez }) {
  const [disparo, setDisparo] = useState(1)
  const visitados = leer('silicio-visitados', [])
  const cel = celebracion(final.porcentaje)
  const sig = final.siguiente_nivel

  const logros = [
    { icono: 'check', titulo: 'Ojo de técnico', texto: 'Todas las parejas correctas', ok: final.parejas === datos.piezas.length, color: 'menta' },
    { icono: 'objetivo', titulo: 'Diagnóstico perfecto', texto: 'Todos los casos resueltos', ok: final.casos === datos.casos.length, color: 'cielo' },
    { icono: 'medalla', titulo: 'Técnico de soporte', texto: 'Llegaste al 60 %', ok: final.porcentaje >= 60, color: 'mantequilla' },
    { icono: 'trofeo', titulo: 'Arquitectura pro', texto: 'Llegaste al 85 %', ok: final.porcentaje >= 85, color: 'coral' },
    { icono: 'ruta', titulo: 'Exploración completa', texto: 'Visitaste los 4 módulos', ok: CONTENIDO.every((r) => visitados.includes(r)), color: 'lavanda' },
    { icono: 'reiniciar', titulo: 'Sin rendirse', texto: 'Hiciste el reto otra vez', ok: ronda > 0, color: 'rosa' },
  ]
  const ganados = logros.filter((l) => l.ok).length

  return (
    <div className="reporte">
      <Confeti disparo={disparo} />

      <section className="reporte-hero">
        <span className="reporte-burbuja r1" aria-hidden="true" />
        <span className="reporte-burbuja r2" aria-hidden="true" />
        <span className="reporte-burbuja r3" aria-hidden="true" />
        <div className="reporte-hero-texto">
          <span className="reporte-etiqueta"><Icono nombre="chispa" tamano={15} /> Reporte de laboratorio</span>
          <h2><span aria-hidden="true">{cel.emoji}</span> {cel.titulo}</h2>
          <p>
            Tu nivel es <strong>{final.nivel}</strong>. {final.mensaje}
          </p>
          <div className="reporte-cifras">
            <div><strong>{final.parejas}/{datos.piezas.length}</strong><span>parejas</span></div>
            <div><strong>{final.casos}/{datos.casos.length}</strong><span>casos</span></div>
            <div><strong>{ganados}/{logros.length}</strong><span>logros</span></div>
          </div>
          {sig ? (
            <div className="reporte-meta">
              <div className="reporte-meta-barra"><i style={{ width: `${(final.porcentaje / sig.minimo) * 100}%` }} /></div>
              <span>Te faltan <strong>{sig.minimo - final.porcentaje} puntos porcentuales</strong> para ser {sig.nombre}.</span>
            </div>
          ) : (
            <div className="reporte-meta"><span><strong>Llegaste al nivel más alto.</strong> ¡Felicidades!</span></div>
          )}
        </div>
        <AnilloPuntaje porcentaje={final.porcentaje} />
      </section>

      <div className="reporte-rejilla">
        <div className="reporte-columna">
          <section className="tarjeta">
            <h3 className="tarjeta-titulo"><Icono nombre="simulacion" tamano={20} /> ¿Cómo te fue en cada tema?</h3>
            <ul className="temas-lista">
              {final.temas.map((t, i) => {
                const m = modulo(t.id)
                return (
                  <li key={t.id} style={{ '--c': `var(--${m.color})`, '--cf': `var(--${m.color}-fuerte)`, '--retraso': `${0.3 + i * 0.15}s` }}>
                    <span className="tema-icono"><Icono nombre={m.icono} tamano={20} /></span>
                    <div className="tema-cuerpo">
                      <div className="tema-fila">
                        <strong>{t.nombre}</strong>
                        {t.id === final.fuerte && <em className="tema-sello fuerte">Tu punto fuerte</em>}
                        {t.id === final.a_reforzar && <em className="tema-sello reforzar">Para reforzar</em>}
                        <b>{t.aciertos} de {t.total}</b>
                      </div>
                      <div className="tema-barra"><i style={{ width: `${t.porcentaje}%` }} /></div>
                    </div>
                  </li>
                )
              })}
            </ul>
          </section>

          <section className="tarjeta">
            <h3 className="tarjeta-titulo"><Icono nombre="libro" tamano={20} /> Para repasar</h3>
            {final.repaso.length === 0 ? (
              <div className="repaso-perfecto">
                <span aria-hidden="true">🌟</span>
                <p><strong>No fallaste nada.</strong> Dominas las piezas, los buses, los recursos y los ambientes.</p>
              </div>
            ) : (
              <ul className="repaso-lista">
                {final.repaso.map((r) => {
                  const m = modulo(r.tema)
                  return (
                    <li key={r.titulo} style={{ '--cf': `var(--${m.color}-fuerte)` }}>
                      <div className="repaso-cabeza">
                        <span>{r.tipo === 'pareja' ? 'Pareja' : 'Caso'}</span>
                        <strong>{r.titulo}</strong>
                        <a href={`#/${m.ruta}`}>Repasar en {m.nombre} <Icono nombre="flecha" tamano={14} /></a>
                      </div>
                      <p className="repaso-mal"><Icono nombre="equis" tamano={15} /> Respondiste: {r.tu_respuesta}</p>
                      <p className="repaso-bien"><Icono nombre="check" tamano={15} /> Correcto: {r.correcta}</p>
                      {r.explicacion && <p className="repaso-por-que">{r.explicacion}</p>}
                    </li>
                  )
                })}
              </ul>
            )}
          </section>
        </div>

        <div className="reporte-columna">
          <Credencial final={final} />

          <section className="tarjeta">
            <h3 className="tarjeta-titulo"><Icono nombre="trofeo" tamano={20} /> Logros <small className="contador-logros">{ganados} de {logros.length}</small></h3>
            <ul className="logros">
              {logros.map((l, i) => (
                <li key={l.titulo} className={l.ok ? 'ganado' : 'bloqueado'} style={{ '--c': `var(--${l.color})`, '--cf': `var(--${l.color}-fuerte)`, '--retraso': `${0.4 + i * 0.12}s` }}>
                  <span className="logro-icono"><Icono nombre={l.icono} tamano={22} /></span>
                  <strong>{l.titulo}</strong>
                  <small>{l.ok ? l.texto : `Pendiente: ${l.texto.toLowerCase()}`}</small>
                </li>
              ))}
            </ul>
          </section>

          <section className="tarjeta">
            <h3 className="tarjeta-titulo"><Icono nombre="ruta" tamano={20} /> Tu recorrido</h3>
            <ol className="recorrido-final">
              {MODULOS.map((m) => {
                const visto = m.ruta === 'evaluacion' || visitados.includes(m.ruta)
                return (
                  <li key={m.ruta} className={visto ? 'visto' : ''} style={{ '--c': `var(--${m.color})` }}>
                    <span><Icono nombre={visto ? 'check' : m.icono} tamano={16} /></span>
                    <a href={`#/${m.ruta}`}>{m.nombre}</a>
                  </li>
                )
              })}
            </ol>
          </section>
        </div>
      </div>

      <div className="reporte-acciones">
        <button className="boton boton-principal" onClick={() => window.print()} style={{ '--boton': 'var(--lavanda-fuerte)' }}>
          <Icono nombre="imprimir" tamano={18} /> Imprimir o guardar como PDF
        </button>
        <button className="boton boton-secundario" onClick={() => setDisparo((d) => d + 1)}>
          <Icono nombre="chispa" tamano={18} /> Más confeti
        </button>
        <button className="boton boton-secundario" onClick={alOtraVez}>
          <Icono nombre="reiniciar" tamano={18} /> Hacer el reto otra vez
        </button>
        <a className="boton boton-secundario" href="#/">Ir al inicio</a>
      </div>
    </div>
  )
}
