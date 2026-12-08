// Evaluacion.jsx · Módulo 5: reto en dos partes.
// 1) Emparejar cada pieza con su función.  2) Resolver casos de taller.  El servidor califica.

import { useState } from 'react'
import { api } from '../api'
import { usePeticion } from '../usePeticion'
import { Aviso, Cabecera, ErrorCarga, Esqueleto } from '../ui/Estados'
import Icono from '../ui/Icono'
import ReporteFinal from './Reporte'
import { Guia, SiguienteModulo } from '../ui/Guia'
import { MODULOS } from '../modulos'

// Módulo donde se repasa el tema de cada caso
const REPASO = ['componentes', 'componentes', 'aplicaciones', 'chipset', 'ambientes', 'ambientes', 'componentes']

const COLORES = ['#1A9E92', '#E8643F', '#2F7FD8', '#D99A00', '#7A68D6', '#D9558A']

function Parejas({ datos, alTerminar, alRevisar }) {
  const [activa, setActiva] = useState(null)
  const [uniones, setUniones] = useState({}) // pieza -> función
  const [revision, setRevision] = useState(null)
  const [enviando, setEnviando] = useState(false)
  const [errorEnvio, setErrorEnvio] = useState(null)

  const colorDe = (pieza) => COLORES[datos.piezas.indexOf(pieza) % COLORES.length]
  const piezaDeFuncion = (f) => Object.keys(uniones).find((p) => uniones[p] === f)

  const tocarPieza = (p) => {
    if (revision) return
    if (uniones[p]) {
      setUniones(({ [p]: _, ...resto }) => resto)
      setActiva(p)
      return
    }
    setActiva(activa === p ? null : p)
  }
  const tocarFuncion = (f) => {
    if (revision || !activa) return
    setUniones((u) => {
      const limpio = Object.fromEntries(Object.entries(u).filter(([, v]) => v !== f))
      return { ...limpio, [activa]: f }
    })
    setActiva(null)
  }

  const completas = Object.keys(uniones).length === datos.piezas.length
  const revisar = async () => {
    setEnviando(true)
    setErrorEnvio(null)
    try {
      const r = await api.parejas(uniones)
      setRevision(r)
      alRevisar?.(r)
    } catch (e) {
      setErrorEnvio(e)
    } finally {
      setEnviando(false)
    }
  }

  return (
    <div className="parte">
      <p className="texto-suave">Toca una pieza y luego la función que le corresponde. Para deshacer, toca la pieza otra vez.</p>
      <div className="tablero-parejas">
        <ul className="columna-piezas">
          {datos.piezas.map((p) => (
            <li key={p}>
              <button
                className={`ficha-pareja ${activa === p ? 'activa' : ''} ${uniones[p] ? 'unida' : ''} ${revision ? (revision.detalle[p] ? 'bien' : 'mal') : ''}`}
                style={{ '--c': colorDe(p) }}
                onClick={() => tocarPieza(p)}
                aria-pressed={activa === p}
              >
                <span className="punto-pareja" />
                {p}
                {revision && <Icono nombre={revision.detalle[p] ? 'check' : 'equis'} tamano={16} grosor={2.8} />}
              </button>
            </li>
          ))}
        </ul>
        <ul className="columna-funciones">
          {datos.funciones.map((f) => {
            const pieza = piezaDeFuncion(f.id)
            return (
              <li key={f.id}>
                <button
                  className={`ficha-pareja funcion ${pieza ? 'unida' : ''} ${activa && !revision ? 'disponible' : ''}`}
                  style={pieza ? { '--c': colorDe(pieza) } : undefined}
                  onClick={() => tocarFuncion(f.id)}
                  disabled={!!revision}
                >
                  <span className="punto-pareja" />
                  <span>{f.texto}</span>
                  {pieza && <small>{pieza}</small>}
                </button>
              </li>
            )
          })}
        </ul>
      </div>
      {errorEnvio && <Aviso tipo="error">{errorEnvio.message}</Aviso>}
      {revision ? (
        <div className="cierre-parte">
          <Aviso tipo={revision.correctas === revision.total ? 'exito' : 'info'}>
            Acertaste {revision.correctas} de {revision.total} parejas.
          </Aviso>
          <button className="boton boton-principal" onClick={() => alTerminar(uniones)} style={{ '--boton': 'var(--lavanda-fuerte)' }}>
            Seguir con los casos <Icono nombre="flecha" tamano={18} />
          </button>
        </div>
      ) : (
        <div className="cierre-parte">
          <span className="texto-suave">{Object.keys(uniones).length} de {datos.piezas.length} unidas</span>
          <button className="boton boton-principal" onClick={revisar} disabled={!completas || enviando} style={{ '--boton': 'var(--lavanda-fuerte)' }}>
            {enviando ? 'Revisando…' : 'Revisar parejas'}
          </button>
        </div>
      )}
    </div>
  )
}

function Casos({ casos, alTerminar, alResponder, alCambiar }) {
  const [indice, setIndice] = useState(0)
  const [respuestas, setRespuestas] = useState({})
  const [revisiones, setRevisiones] = useState({})
  const [enviando, setEnviando] = useState(false)
  const [errorEnvio, setErrorEnvio] = useState(null)
  const caso = casos[indice]
  const revision = revisiones[indice]
  const ultimo = indice === casos.length - 1

  const elegir = async (opcion) => {
    if (revision || enviando) return
    setEnviando(true)
    setErrorEnvio(null)
    try {
      const r = await api.caso(caso.numero, opcion)
      setRespuestas((x) => ({ ...x, [caso.numero]: opcion }))
      setRevisiones((x) => ({ ...x, [indice]: r }))
      alResponder?.(indice, r.correcta)
    } catch (e) {
      setErrorEnvio(e)
    } finally {
      setEnviando(false)
    }
  }

  return (
    <div className="parte">
      <div className="contador-casos" aria-label={`Caso ${indice + 1} de ${casos.length}`}>
        {casos.map((_, i) => (
          <span key={i} className={revisiones[i] ? (revisiones[i].correcta ? 'bien' : 'mal') : i === indice ? 'actual' : ''}>{i + 1}</span>
        ))}
      </div>
      <article className="orden-taller">
        <header>
          <span>Orden de servicio #{String(indice + 1).padStart(3, '0')}</span>
          <h3>{caso.titulo}</h3>
        </header>
        <p className="orden-texto">{caso.texto}</p>
        <p className="orden-pregunta">{caso.pregunta}</p>
        <div className="opciones-caso">
          {caso.opciones.map((o, i) => {
            let estado = ''
            if (revision) estado = i === revision.opcion_correcta ? 'correcta' : i === respuestas[caso.numero] ? 'incorrecta' : 'apagada'
            return (
              <button key={i} className={`opcion-caso ${estado}`} onClick={() => elegir(i)} disabled={!!revision || enviando}>
                {o}
                {estado === 'correcta' && <Icono nombre="check" tamano={17} grosor={2.8} />}
                {estado === 'incorrecta' && <Icono nombre="equis" tamano={17} grosor={2.8} />}
              </button>
            )
          })}
        </div>
        {errorEnvio && <Aviso tipo="error">{errorEnvio.message}</Aviso>}
        {revision && (
          <p className={`diagnostico ${revision.correcta ? 'bien' : 'mal'}`}>
            <strong>{revision.correcta ? 'Buen diagnóstico.' : 'Ese no era el problema.'}</strong> {revision.explicacion}
          </p>
        )}
      </article>
      <div className="cierre-parte">
        <span className="texto-suave">{revision ? '' : 'Elige una opción para continuar.'}</span>
        <button
          className="boton boton-principal"
          disabled={!revision}
          onClick={() => { if (ultimo) alTerminar(respuestas); else { setIndice(indice + 1); alCambiar?.(indice + 1) } }}
          style={{ '--boton': 'var(--lavanda-fuerte)' }}
        >
          {ultimo ? 'Ver mi resultado' : 'Siguiente caso'} <Icono nombre="flecha" tamano={18} />
        </button>
      </div>
    </div>
  )
}

export default function Evaluacion() {
  const { datos, cargando, error, recargar } = usePeticion(api.evaluacion)
  const [parte, setParte] = useState(0)
  const [parejas, setParejas] = useState(null)
  const [final, setFinal] = useState(null)
  const [errorFinal, setErrorFinal] = useState(null)
  const [ronda, setRonda] = useState(0)
  const [marcador, setMarcador] = useState({ parejas: null, casos: {}, casoActual: 0 })

  if (cargando) return <Esqueleto alto={360} />
  if (error) return <ErrorCarga error={error} alRepetir={recargar} />

  const terminarCasos = async (casos) => {
    setErrorFinal(null)
    try {
      setFinal(await api.resultado(parejas, casos))
      setParte(2)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch (e) {
      setErrorFinal(e)
    }
  }

  const otraVez = () => {
    setParte(0)
    setParejas(null)
    setFinal(null)
    setMarcador({ parejas: null, casos: {}, casoActual: 0 })
    setRonda((r) => r + 1)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="vista">
      <Cabecera
        etiqueta="Módulo 5"
        titulo="Evaluación"
        texto="Un reto en dos partes: primero relaciona cada pieza con lo que hace y después resuelve casos de clientes del taller."
        color="lavanda"
        icono="quiz"
      />
      <Guia
        actual={parte}
        pasos={[
          { titulo: 'Empareja', texto: 'Une cada pieza con lo que hace.' },
          { titulo: 'Casos de taller', texto: 'Lee el problema de cada cliente y elige el diagnóstico.' },
          { titulo: 'Tu nivel', texto: 'Mira tu puntaje y repasa lo que fallaste.' },
        ]}
      />
      {parte === 2 && final ? (
        <ReporteFinal final={final} datos={datos} ronda={ronda} alOtraVez={otraVez} />
      ) : (
      <div className="reto-escena">

      <section className="tarjeta reto" key={ronda}>


        {parte === 0 && <Parejas datos={datos} alRevisar={(r) => setMarcador((m) => ({ ...m, parejas: r.correctas }))} alTerminar={(u) => { setParejas(u); setParte(1) }} />}
        {parte === 1 && (
          <Casos
            casos={datos.casos}
            alTerminar={terminarCasos}
            alResponder={(i, ok) => setMarcador((m) => ({ ...m, casos: { ...m.casos, [i]: ok } }))}
            alCambiar={(i) => setMarcador((m) => ({ ...m, casoActual: i }))}
          />
        )}
        {errorFinal && <Aviso tipo="error">{errorFinal.message}</Aviso>}
      </section>

      <aside className="tarjeta marcador-lateral">
        <span className="etiqueta-cat" style={{ '--c': 'var(--lavanda-fuerte)' }}>Tu marcador</span>
        <div className="marcador-vivo">
          <div><span>Parejas</span><strong>{marcador.parejas ?? '–'}<small>/{datos.piezas.length}</small></strong></div>
          <div><span>Casos</span><strong>{Object.values(marcador.casos).filter(Boolean).length}<small>/{datos.casos.length}</small></strong></div>
        </div>
        <div className="mini-casos" aria-hidden="true">
          {datos.casos.map((c, i) => (
            <span key={i} className={i in marcador.casos ? (marcador.casos[i] ? 'bien' : 'mal') : ''} title={c.titulo} />
          ))}
        </div>
        {parte === 1 && (() => {
          const m = MODULOS.find((x) => x.ruta === REPASO[marcador.casoActual])
          return (
            <div className="repasa">
              <Icono nombre="info" tamano={17} />
              <p>¿Dudas con este caso? El tema se ve en el módulo <a href={`#/${m.ruta}`}>{m.nombre}</a>.</p>
            </div>
          )
        })()}
        {parte === 0 && (
          <div className="repasa">
            <Icono nombre="info" tamano={17} />
            <p>Si no recuerdas una función, abre la ficha de esa pieza en <a href="#/componentes">Componentes</a>.</p>
          </div>
        )}
        <p className="texto-suave">Niveles: Aprendiz (menos de 60 %), Técnico de soporte (60 %) y Arquitecto de hardware (85 % o más).</p>
      </aside>
      </div>
      )}
      <SiguienteModulo actual="evaluacion" terminado={parte === 2} />
    </div>
  )
}
