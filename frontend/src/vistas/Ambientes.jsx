// Ambientes.jsx · Módulo 4: elige un lugar, describe sus necesidades y tu presupuesto, arma tu propio
// equipo con precios en vivo y compáralo lado a lado con la propuesta del sistema.

import { useEffect, useRef, useState } from 'react'
import { api } from '../api'
import { formatoPesos } from '../modulos'
import { usePeticion } from '../usePeticion'
import { Aviso, Cabecera, ErrorCarga, Esqueleto } from '../ui/Estados'
import { Guia, SiguienteModulo } from '../ui/Guia'
import Icono from '../ui/Icono'

const PREGUNTAS = [
  { clave: 'intensidad', titulo: '¿Qué tan pesado es el trabajo?', icono: 'cpu' },
  { clave: 'criticidad', titulo: '¿Qué pasa si el equipo se apaga?', icono: 'rayo' },
  { clave: 'datos', titulo: '¿Dónde se guarda la información?', icono: 'ssd' },
  { clave: 'movilidad', titulo: '¿El equipo se mueve?', icono: 'teclado' },
]
const ICONO_RECURSO = { cpu: 'cpu', ram: 'ram', almacenamiento: 'ssd', gpu: 'gpu', red: 'red', proteccion: 'rayo', formato: 'monitor' }
const ESTADO = {
  falta: { texto: 'Te falta', clase: 'falta' },
  justo: { texto: 'Justo', clase: 'justo' },
  margen: { texto: 'Con margen', clase: 'margen' },
  sobra: { texto: 'Te sobra', clase: 'sobra' },
}
const ESTADO_PRESUPUESTO = { dentro: 'Dentro del presupuesto', encima: 'Se pasa del presupuesto', debajo: 'Por debajo del presupuesto' }

function Barra({ min, max, valores }) {
  // Escala que va del 0 hasta un poco más del máximo del presupuesto
  const tope = Math.max(max * 1.35, ...valores.map((v) => v.valor * 1.08))
  const pct = (v) => `${Math.min((v / tope) * 100, 100)}%`
  return (
    <div className="barra-presupuesto">
      <div className="barra-presupuesto-pista">
        <span className="rango" style={{ left: pct(min), width: `calc(${pct(max)} - ${pct(min)})` }} />
        {valores.map((v) => (
          <span key={v.etiqueta} className={`marcador ${v.clase}`} style={{ left: pct(v.valor) }}>
            <b>{v.etiqueta}</b>
          </span>
        ))}
      </div>
      <div className="barra-presupuesto-pie">
        <span>$0</span>
        <span>Presupuesto: {formatoPesos(min)} – {formatoPesos(max)}</span>
      </div>
    </div>
  )
}

function Niveles({ fila }) {
  if (!fila.nivel_max) return null
  return (
    <div className="niveles" aria-hidden="true">
      {Array.from({ length: fila.nivel_max }).map((_, i) => {
        const n = i + 1
        return (
          <i key={n} className={`${n <= fila.nivel_necesita ? 'necesita' : ''}`}>
            {n === fila.nivel_tuyo && <b className="tuyo" />}
            {n === fila.nivel_propuesta && <b className="prop" />}
          </i>
        )
      })}
    </div>
  )
}

export default function Ambientes() {
  const { datos, cargando, error, recargar } = usePeticion(api.ambientes)
  const [paso, setPaso] = useState(0)
  const [escenario, setEscenario] = useState('')
  const [respuestas, setRespuestas] = useState({})
  const [faltantes, setFaltantes] = useState([])
  const [errorLugar, setErrorLugar] = useState('')
  const [equipo, setEquipo] = useState(null)
  const [resultado, setResultado] = useState(null)
  const [enviando, setEnviando] = useState(false)
  const [errorEnvio, setErrorEnvio] = useState(null)
  const arriba = useRef(null)

  useEffect(() => {
    arriba.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [paso])

  if (cargando) return <Esqueleto alto={420} />
  if (error) return <ErrorCarga error={error} alRepetir={recargar} />

  const esc = datos.escenarios.find((e) => e.id === escenario)
  const opcionesPregunta = {
    intensidad: Object.entries(datos.intensidades).map(([k, v]) => [k, v.nombre, v.ejemplo]),
    criticidad: Object.entries(datos.criticidades).map(([k, v]) => [k, k[0].toUpperCase() + k.slice(1), v]),
    datos: Object.entries(datos.datos).map(([k, v]) => [k, v, null]),
    movilidad: Object.entries(datos.movilidad).map(([k, v]) => [k, v, null]),
  }

  const precio = (r, nivel) => datos.opciones[r].find((o) => o.nivel === nivel)?.precio || 0
  const costoEquipo = (eq) => datos.costo_base + datos.formatos[eq.formato].precio + Object.keys(datos.recursos).reduce((t, r) => t + precio(r, eq[r]), 0)

  const responder = (clave, valor) => {
    setRespuestas((r) => ({ ...r, [clave]: valor }))
    setFaltantes((f) => f.filter((x) => x !== clave))
  }

  const aNecesidades = () => {
    if (!escenario) return setErrorLugar('Elige un lugar para continuar.')
    setErrorLugar('')
    setPaso(1)
  }

  const aArmar = () => {
    const sin = [...PREGUNTAS.map((p) => p.clave), 'presupuesto'].filter((c) => !respuestas[c])
    setFaltantes(sin)
    if (sin.length) return
    if (!equipo) setEquipo({ formato: esc.formato, cpu: 2, ram: 2, almacenamiento: 2, gpu: 1, red: 2, proteccion: 1 })
    setPaso(2)
  }

  const comparar = async () => {
    setEnviando(true)
    setErrorEnvio(null)
    try {
      setResultado(await api.evaluarEquipo({ escenario, ...respuestas, mi_equipo: equipo }))
      setPaso(3)
    } catch (e) {
      setErrorEnvio(e)
    } finally {
      setEnviando(false)
    }
  }

  const usarPropuesta = () => {
    setEquipo({ ...resultado.propuesta })
    setPaso(2)
  }

  const rango = esc && respuestas.presupuesto ? esc.presupuestos[respuestas.presupuesto] : null
  const total = equipo ? costoEquipo(equipo) : 0

  return (
    <div className="vista" ref={arriba} style={{ scrollMarginTop: 90 }}>
      <Cabecera
        etiqueta="Módulo 4"
        titulo="Ambientes de servicio"
        texto="Elige un lugar, cuéntanos cómo se trabaja ahí y cuánto quieres gastar. Luego arma tu propio equipo y compáralo con el que te proponemos."
        color="mantequilla"
        icono="edificio"
      />
      <Guia
        actual={paso}
        pasos={[
          { titulo: 'Elige el lugar', texto: 'Hogar, oficina, laboratorio, centro de datos, comercio o escuela.' },
          { titulo: 'Necesidades y presupuesto', texto: 'Cuatro preguntas rápidas y si tu presupuesto es bajo, medio o alto.' },
          { titulo: 'Arma tu equipo', texto: 'Elige cada pieza; el precio se suma al instante.' },
          { titulo: 'Compara', texto: 'Tu equipo contra la propuesta: qué te falta, qué te sobra y por qué.' },
        ]}
      />

      {paso === 0 && (
        <section className="tarjeta paso-cuerpo">
          <h2>¿Para qué lugar es el equipo?</h2>
          <div className="lugares" role="radiogroup" aria-label="Ambiente" aria-invalid={!!errorLugar}>
            {datos.escenarios.map((x) => (
              <button key={x.id} role="radio" aria-checked={escenario === x.id} className={`lugar ${escenario === x.id ? 'activo' : ''}`} onClick={() => { setEscenario(x.id); setErrorLugar(''); setEquipo(null) }}>
                <span className="lugar-icono"><Icono nombre={x.id} tamano={28} /></span>
                <strong>{x.nombre}</strong>
                <small>{x.descripcion}</small>
              </button>
            ))}
          </div>
          {errorLugar && <p className="campo-error">{errorLugar}</p>}
          <div className="fila-botones fin">
            <button className="boton boton-principal" onClick={aNecesidades} style={{ '--boton': 'var(--mantequilla-fuerte)' }}>
              Siguiente <Icono nombre="flecha" tamano={18} />
            </button>
          </div>
        </section>
      )}

      {paso === 1 && (
        <section className="tarjeta paso-cuerpo">
          <h2>¿Cómo se trabaja en: {esc.nombre.toLowerCase()}?</h2>
          <div className="cuestionario">
            {PREGUNTAS.map((p) => (
              <fieldset key={p.clave} className={`pregunta-necesidad ${faltantes.includes(p.clave) ? 'falta' : ''}`}>
                <legend><Icono nombre={p.icono} tamano={19} /> {p.titulo}</legend>
                <div className="respuestas">
                  {opcionesPregunta[p.clave].map(([valor, nombre, ayuda]) => (
                    <label key={valor} className={`respuesta ${respuestas[p.clave] === valor ? 'activa' : ''}`}>
                      <input type="radio" name={p.clave} checked={respuestas[p.clave] === valor} onChange={() => responder(p.clave, valor)} />
                      <strong>{nombre}</strong>
                      {ayuda && <small>{ayuda}</small>}
                    </label>
                  ))}
                </div>
                {faltantes.includes(p.clave) && <p className="campo-error">Responde esta pregunta.</p>}
              </fieldset>
            ))}
          </div>
          <fieldset className={`pregunta-necesidad presupuestos ${faltantes.includes('presupuesto') ? 'falta' : ''}`}>
            <legend><Icono nombre="estrella" tamano={19} /> ¿Cuánto quieres gastar por equipo?</legend>
            <div className="presupuesto-opciones">
              {Object.entries(datos.presupuestos).map(([k, nombre]) => (
                <label key={k} className={`presupuesto-opcion ${respuestas.presupuesto === k ? 'activa' : ''}`}>
                  <input type="radio" name="presupuesto" checked={respuestas.presupuesto === k} onChange={() => responder('presupuesto', k)} />
                  <strong>{nombre}</strong>
                  <span>{formatoPesos(esc.presupuestos[k][0])} – {formatoPesos(esc.presupuestos[k][1])}</span>
                </label>
              ))}
            </div>
            <small className="texto-suave">Los rangos cambian según el lugar: un servidor cuesta mucho más que una PC de casa.</small>
            {faltantes.includes('presupuesto') && <p className="campo-error">Elige un presupuesto.</p>}
          </fieldset>
          <div className="fila-botones entre">
            <button className="boton boton-secundario" onClick={() => setPaso(0)}><Icono nombre="atras" tamano={18} /> Atrás</button>
            <button className="boton boton-principal" onClick={aArmar} style={{ '--boton': 'var(--mantequilla-fuerte)' }}>
              Armar mi equipo <Icono nombre="flecha" tamano={18} />
            </button>
          </div>
        </section>
      )}

      {paso === 2 && equipo && (
        <div className="armado">
          <section className="tarjeta armado-opciones">
            <h2 className="tarjeta-titulo"><Icono nombre="cpu" /> Arma tu equipo para {esc.nombre.toLowerCase()}</h2>
            <p className="texto-suave">Elige una opción por pieza. No hay respuesta única: después verás qué tan bien le queda al lugar.</p>
            <div className="armado-fila">
              <span className="armado-recurso"><Icono nombre="monitor" tamano={18} /> Formato</span>
              <div className="armado-chips">
                {Object.entries(datos.formatos).map(([k, f]) => (
                  <button key={k} className={`opcion-armado ${equipo.formato === k ? 'activa' : ''}`} onClick={() => setEquipo({ ...equipo, formato: k })} title={f.nota}>
                    <strong>{f.nombre}</strong>
                    <small>{f.precio ? `+${formatoPesos(f.precio)}` : 'incluido'}</small>
                  </button>
                ))}
              </div>
            </div>
            {Object.entries(datos.recursos).map(([r, nombre]) => (
              <div key={r} className="armado-fila">
                <span className="armado-recurso"><Icono nombre={ICONO_RECURSO[r]} tamano={18} /> {nombre}</span>
                <div className="armado-chips">
                  {datos.opciones[r].map((o) => (
                    <button key={o.nivel} className={`opcion-armado ${equipo[r] === o.nivel ? 'activa' : ''}`} onClick={() => setEquipo({ ...equipo, [r]: o.nivel })}>
                      <strong>{o.nombre}</strong>
                      <small>{o.precio ? formatoPesos(o.precio) : 'sin costo'}</small>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </section>

          <aside className="tarjeta armado-resumen">
            <span className="etiqueta-cat" style={{ '--c': 'var(--mantequilla-fuerte)' }}>Tu equipo</span>
            <strong className="armado-total">{formatoPesos(total)}</strong>
            <span className={`pildora ${total > rango[1] ? 'pildora-coral' : total < rango[0] ? '' : 'pildora-menta'}`}>
              {total > rango[1] ? 'Te pasas del presupuesto' : total < rango[0] ? 'Por debajo del presupuesto' : 'Dentro del presupuesto'}
            </span>
            <Barra min={rango[0]} max={rango[1]} valores={[{ etiqueta: 'Tú', valor: total, clase: 'tuyo' }]} />
            <ul className="armado-lista">
              <li><span>Base (gabinete, placa, fuente)</span><b>{formatoPesos(datos.costo_base)}</b></li>
              <li><span>{datos.formatos[equipo.formato].nombre}</span><b>{formatoPesos(datos.formatos[equipo.formato].precio)}</b></li>
              {Object.entries(datos.recursos).map(([r, nombre]) => (
                <li key={r}><span>{nombre}: {datos.opciones[r].find((o) => o.nivel === equipo[r]).nombre}</span><b>{formatoPesos(precio(r, equipo[r]))}</b></li>
              ))}
            </ul>
            {errorEnvio && <Aviso tipo="error">{errorEnvio.message}</Aviso>}
            <button className="boton boton-principal boton-ancho" onClick={comparar} disabled={enviando} style={{ '--boton': 'var(--mantequilla-fuerte)' }}>
              {enviando ? 'Comparando…' : 'Comparar con la propuesta'} <Icono nombre="flecha" tamano={18} />
            </button>
            <button className="enlace" onClick={() => setPaso(1)}><Icono nombre="atras" tamano={14} /> Cambiar necesidades</button>
          </aside>
        </div>
      )}

      {paso === 3 && resultado && (
        <>
          <section className="tarjeta comparacion destello">
            <div className="comparacion-cabeza">
              <div className="ajuste" style={{ '--p': resultado.ajuste }}>
                <svg viewBox="0 0 120 120" aria-hidden="true">
                  <circle cx="60" cy="60" r="50" fill="none" stroke="#eceefa" strokeWidth="12" />
                  <circle cx="60" cy="60" r="50" fill="none" strokeWidth="12" strokeLinecap="round" className={resultado.ajuste >= 80 ? 'bien' : resultado.ajuste >= 50 ? 'medio' : 'mal'}
                    strokeDasharray="314.16" strokeDashoffset={314.16 * (1 - resultado.ajuste / 100)} transform="rotate(-90 60 60)" />
                </svg>
                <strong>{resultado.ajuste}%</strong>
                <small>de ajuste</small>
              </div>
              <div className="comparacion-texto">
                <span className="etiqueta-cat" style={{ '--c': 'var(--mantequilla-fuerte)' }}>{resultado.escenario} · presupuesto {resultado.presupuesto.nivel.toLowerCase()}</span>
                <h2>{resultado.veredicto}</h2>
                <div className="costos">
                  <div className="costo tuyo"><span>Tu equipo</span><strong>{formatoPesos(resultado.costo_tuyo)}</strong><small>{ESTADO_PRESUPUESTO[resultado.presupuesto.estado]}</small></div>
                  <div className="costo prop"><span>Propuesta</span><strong>{formatoPesos(resultado.costo_propuesta)}</strong><small>{resultado.propuesta_en_presupuesto ? 'Dentro del presupuesto' : 'Lo más barato posible'}</small></div>
                </div>
              </div>
            </div>
            <Barra
              min={resultado.presupuesto.min}
              max={resultado.presupuesto.max}
              valores={[
                { etiqueta: 'Tú', valor: resultado.costo_tuyo, clase: 'tuyo' },
                { etiqueta: 'Propuesta', valor: resultado.costo_propuesta, clase: 'prop' },
              ]}
            />
          </section>

          <div className="comparacion-cuerpo">
            <section className="tarjeta">
              <h2 className="tarjeta-titulo"><Icono nombre="apps" /> Pieza por pieza</h2>
              <div className="leyenda-niveles">
                <span><i className="muestra-nivel necesita" /> Lo que necesita el lugar</span>
                <span><b className="tuyo" /> Tu equipo</span>
                <span><b className="prop" /> Propuesta</span>
              </div>
              <div className="tabla-desplazable">
                <table className="tabla-comparacion">
                  <thead>
                    <tr><th>Pieza</th><th>Necesita</th><th>Tu equipo</th><th>Propuesta</th><th>Niveles</th></tr>
                  </thead>
                  <tbody>
                    {resultado.filas.map((f) => (
                      <tr key={f.recurso} className={`fila-${ESTADO[f.estado].clase}`}>
                        <th scope="row"><Icono nombre={ICONO_RECURSO[f.recurso]} tamano={17} /> {f.nombre}</th>
                        <td data-label="Necesita">{f.necesita}</td>
                        <td data-label="Tu equipo">
                          <span className={`estado-pieza ${ESTADO[f.estado].clase}`}>{ESTADO[f.estado].texto}</span>
                          <strong>{f.tuyo}</strong>
                          <small>{f.mensaje}</small>
                        </td>
                        <td data-label="Propuesta"><strong>{f.propuesta}</strong></td>
                        <td data-label="Niveles"><Niveles fila={f} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <aside className="comparacion-lado">
              <section className="tarjeta">
                <h3 className="tarjeta-titulo"><Icono nombre="info" /> Por qué el lugar necesita eso</h3>
                <ul className="lista-check">
                  {resultado.motivos.map((m) => <li key={m}><Icono nombre="check" tamano={16} grosor={2.6} />{m}</li>)}
                  {!resultado.motivos.length && <li><Icono nombre="check" tamano={16} grosor={2.6} />Con estas respuestas basta la configuración base del lugar.</li>}
                </ul>
                {resultado.notas_propuesta.map((n) => <Aviso key={n} tipo={resultado.sacrificios.length ? 'aviso' : 'info'}>{n}</Aviso>)}
              </section>
              <section className="tarjeta">
                <h3 className="tarjeta-titulo"><Icono nombre="cpu" /> Arquitectura para este lugar</h3>
                <p className="texto-suave">{resultado.arquitectura}</p>
                <h3 className="tarjeta-titulo pequeno-titulo"><Icono nombre="teclado" /> Periféricos sugeridos</h3>
                <div className="chips">{resultado.perifericos.map((p) => <span key={p} className="chip">{p}</span>)}</div>
              </section>
            </aside>
          </div>

          <div className="fila-botones entre">
            <button className="boton boton-secundario" onClick={() => setPaso(2)}><Icono nombre="atras" tamano={18} /> Ajustar mi equipo</button>
            <div className="fila-botones">
              <button className="boton boton-secundario" onClick={usarPropuesta}><Icono nombre="check" tamano={18} /> Usar la propuesta como base</button>
              <button className="boton boton-principal" onClick={() => { setPaso(0); setEscenario(''); setRespuestas({}); setEquipo(null); setResultado(null) }} style={{ '--boton': 'var(--mantequilla-fuerte)' }}>
                <Icono nombre="reiniciar" tamano={18} /> Otro lugar
              </button>
            </div>
          </div>
        </>
      )}

      <SiguienteModulo actual="ambientes" />
    </div>
  )
}
