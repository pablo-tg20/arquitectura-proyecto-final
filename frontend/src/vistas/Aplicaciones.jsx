// Aplicaciones.jsx · Módulo 3: cuánto ocupa cada aplicación de un equipo de referencia
// (tabla de calor con unidades reales) y qué equipo mínimo y recomendado necesita.

import { useState } from 'react'
import { api } from '../api'
import { usePeticion } from '../usePeticion'
import { Aviso, Cabecera, ErrorCarga, Esqueleto } from '../ui/Estados'
import Icono from '../ui/Icono'
import { Guia, SiguienteModulo } from '../ui/Guia'

// Escala secuencial de un solo tono: más oscuro = ocupa más del equipo
const fondo = (pct) => `color-mix(in srgb, #b23f1f ${Math.round(4 + pct * 0.86)}%, #ffffff)`
const ESTADO = { holgado: 'Holgado', exigido: 'Exigido', al_limite: 'Al límite' }

function TablaUso({ r }) {
  const recursos = Object.entries(r.recursos)
  return (
    <div className="calor-desplazable">
      <table className="calor">
        <caption className="sr">Uso de cada recurso del equipo de referencia por aplicación</caption>
        <thead>
          <tr>
            <th scope="col">Aplicación</th>
            {recursos.map(([k, n]) => <th key={k} scope="col">{n}</th>)}
          </tr>
        </thead>
        <tbody>
          {r.aplicaciones.map((a) => (
            <tr key={a.id}>
              <th scope="row">
                <span className="calor-app"><Icono nombre={a.id} tamano={18} /> {a.nombre}</span>
                <small className="calor-ejemplo">{a.ejemplo}</small>
              </th>
              {a.lecturas.map((l) => (
                <td
                  key={l.recurso}
                  data-label={r.recursos[l.recurso]}
                  className={`celda ${l.porcentaje >= 75 ? 'clara' : ''} ${r.mas_exige[l.recurso] === a.id ? 'lider' : ''}`}
                  style={{ background: fondo(l.porcentaje) }}
                  title={`${a.nombre} · ${r.recursos[l.recurso]}: ${l.valor} ${l.unidad} (${l.porcentaje} % del equipo)`}
                >
                  <strong>{l.valor}<span className="unidad"> {l.unidad}</span></strong>
                  <small>{ESTADO[l.estado]}</small>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default function Aplicaciones() {
  const { datos, cargando, error, recargar } = usePeticion(api.aplicaciones)
  const [elegidas, setElegidas] = useState([])
  const [resultado, setResultado] = useState(null)
  const [enviando, setEnviando] = useState(false)
  const [errorEnvio, setErrorEnvio] = useState(null)
  const [intento, setIntento] = useState(false)

  if (cargando) return <Esqueleto alto={380} />
  if (error) return <ErrorCarga error={error} alRepetir={recargar} />

  const faltan = datos.minimo - elegidas.length
  const alternar = (id) => {
    setResultado(null)
    setElegidas((e) => (e.includes(id) ? e.filter((x) => x !== id) : [...e, id]))
  }

  const medir = async () => {
    setIntento(true)
    if (faltan > 0) return
    setEnviando(true)
    setErrorEnvio(null)
    try {
      setResultado(await api.comparar(elegidas))
      setTimeout(() => document.getElementById('resultado-apps')?.scrollIntoView({ behavior: 'smooth' }), 80)
    } catch (err) {
      setErrorEnvio(err)
    } finally {
      setEnviando(false)
    }
  }

  return (
    <div className="vista">
      <Cabecera
        etiqueta="Módulo 3"
        titulo="Aplicaciones y recursos"
        texto="Abrimos cada programa en la misma computadora y anotamos cuánto procesador, memoria, gráficos, disco y red ocupa."
        color="coral"
        icono="apps"
      />
      <Guia
        actual={resultado ? 2 : faltan <= 0 ? 1 : 0}
        pasos={[
          { titulo: 'Elige 3 o más', texto: 'Marca las aplicaciones que quieras comparar.' },
          { titulo: 'Mide su uso', texto: 'Las abrimos en el mismo equipo de prueba.' },
          { titulo: 'Lee el monitor', texto: 'Más oscuro = ocupa más. Luego abre cada una para ver qué equipo necesita.' },
        ]}
      />

      <div className="apps-inicio">
      <section className="tarjeta referencia">
        <h2 className="tarjeta-titulo"><Icono nombre="monitor" /> Equipo de prueba</h2>
        <dl>
          {Object.entries(datos.equipo).map(([k, v]) => (
            <div key={k}>
              <dt>{datos.recursos[k]}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="tarjeta">
        <h2 className="tarjeta-titulo"><Icono nombre="check" /> ¿Qué aplicaciones quieres medir?</h2>
        <div className="rejilla-apps">
          {datos.programas.map((p) => {
            const activa = elegidas.includes(p.id)
            return (
              <button key={p.id} className={`tarjeta-app ${activa ? 'activa' : ''}`} onClick={() => alternar(p.id)} aria-pressed={activa}>
                <span className="tarjeta-app-icono"><Icono nombre={p.id} tamano={26} /></span>
                <span className="tarjeta-app-texto">
                  <strong>{p.nombre}</strong>
                  <small>{p.ejemplo}</small>
                </span>
                <span className="casilla" aria-hidden="true">{activa && <Icono nombre="check" tamano={14} grosor={3} />}</span>
              </button>
            )
          })}
        </div>
        <div className="fila-accion">
          <p className={`requisito ${faltan > 0 ? (intento ? 'falta' : '') : 'listo'}`}>
            <Icono nombre={faltan > 0 ? 'info' : 'check'} tamano={17} />
            {faltan > 0 ? `Elige al menos ${datos.minimo} (llevas ${elegidas.length}).` : `${elegidas.length} aplicaciones listas.`}
          </p>
          <button className="boton boton-principal" onClick={medir} disabled={enviando} style={{ '--boton': 'var(--coral-fuerte)' }}>
            <Icono nombre="simulacion" tamano={18} /> {enviando ? 'Midiendo…' : 'Medir uso'}
          </button>
        </div>
        {errorEnvio && <Aviso tipo="error">{errorEnvio.message}</Aviso>}
      </section>
      </div>

      {resultado && (
        <div id="resultado-apps" className="resultado-apps">
          <section className="tarjeta destello">
            <div className="calor-cabeza">
              <h2 className="tarjeta-titulo"><Icono nombre="simulacion" /> Monitor de recursos</h2>
              <div className="escala" aria-label="Escala de color">
                <span>0 % del equipo</span>
                <i />
                <span>100 %</span>
              </div>
            </div>
            <TablaUso r={resultado} />
            <p className="nota-calor">
              El borde oscuro marca la aplicación que más ocupa cada recurso. «Al límite» significa 90 % o más del equipo de prueba.
            </p>
            <p className="conclusion">{resultado.conclusion}</p>
          </section>

          <section className="tarjeta">
            <h2 className="tarjeta-titulo"><Icono nombre="cpu" /> ¿Con qué equipo conviene usarla?</h2>
            <div className="acordeon">
              {resultado.aplicaciones.map((a, i) => (
                <details key={a.id} open={i === 0}>
                  <summary>
                    <span className="calor-app"><Icono nombre={a.id} tamano={20} /> {a.nombre}</span>
                    <span className="pildora pildora-coral">Más exigido: {resultado.recursos[a.dominante]}</span>
                    <Icono nombre="flecha" tamano={18} className="acordeon-flecha" />
                  </summary>
                  <p className="justificacion">{a.veredicto}</p>
                  <div className="tabla-desplazable">
                    <table className="requisitos">
                      <thead>
                        <tr><th>Recurso</th><th>Mínimo</th><th>Recomendado</th><th>¿Por qué lo usa?</th></tr>
                      </thead>
                      <tbody>
                        {a.lecturas.map((l) => (
                          <tr key={l.recurso} className={l.recurso === a.dominante ? 'principal' : ''}>
                            <th scope="row">{resultado.recursos[l.recurso]}</th>
                            <td data-label="Mínimo">{l.minimo}</td>
                            <td data-label="Recomendado"><strong>{l.recomendado}</strong></td>
                            <td data-label="¿Por qué lo usa?">{l.por_que}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </details>
              ))}
            </div>
          </section>
        </div>
      )}
      <SiguienteModulo actual="aplicaciones" />
    </div>
  )
}
