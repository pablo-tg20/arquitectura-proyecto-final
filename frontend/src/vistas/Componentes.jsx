// Componentes.jsx · Módulo 1: elige un aparato, míralo desarmado en capas, conoce su arquitectura
// y abre la ficha de cada pieza con el modelo que trae ese aparato.

import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { api } from '../api'
import { ICONO_PIEZA } from '../modulos'
import { usePeticion } from '../usePeticion'
import Capas, { CAPAS } from '../ui/Capas'
import { Cabecera, ErrorCarga, Esqueleto, Vacio } from '../ui/Estados'
import Icono from '../ui/Icono'
import { ComparaArquitecturas, ExplicaArquitectura } from '../ui/Arquitectura'
import { Guia, SiguienteModulo } from '../ui/Guia'

const PIEZAS_CAPA = {
  es: ['teclado', 'monitor', 'red'],
  graficos: ['gpu'],
  memoria: ['ram', 'ssd', 'hdd'],
  proceso: ['cpu', 'cache'],
  placa: ['placa', 'chipset'],
  energia: ['fuente'],
}

function useRetraso(valor, ms = 250) {
  const [v, setV] = useState(valor)
  useEffect(() => {
    const id = setTimeout(() => setV(valor), ms)
    return () => clearTimeout(id)
  }, [valor, ms])
  return v
}

function Ficha({ aparato, id, alElegir }) {
  const { datos: f, cargando, error, recargar } = usePeticion(() => api.pieza(aparato, id), [aparato, id])
  if (cargando) return <Esqueleto alto={60} filas={5} />
  if (error) return <ErrorCarga error={error} alRepetir={recargar} />
  return (
    <article className="ficha" style={{ '--c': `var(--cat-${f.categoria})`, '--c-suave': `var(--cat-${f.categoria}-suave)` }}>
      <div className="ficha-portada">
        <span className="ficha-icono">
          <Icono nombre={ICONO_PIEZA[f.id]} tamano={36} grosor={1.6} />
        </span>
        <span className="etiqueta-cat">{f.categoria_nombre} · {f.dispositivo}</span>
        <h2>{f.nombre}</h2>
        <p className="ficha-modelo">{f.modelo}</p>
      </div>

      <p className="ficha-funcion">{f.funcion}</p>
      <p className="ficha-texto">{f.detalle}</p>

      <section>
        <h3>En este aparato</h3>
        <ul className="ficha-datos">
          {f.specs.map(([k, v]) => (
            <li key={k}>
              <span>{k}</span>
              <strong>{v}</strong>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h3>Se comunica con</h3>
        {f.relacionadas.length ? (
          <ul className="ficha-enlaces">
            {f.relacionadas.map((r) => (
              <li key={r.id}>
                <button
                  className="ficha-enlace"
                  style={{ '--c': `var(--cat-${r.categoria})`, '--c-suave': `var(--cat-${r.categoria}-suave)` }}
                  onClick={() => alElegir(r.id)}
                >
                  <Icono nombre={ICONO_PIEZA[r.id]} tamano={18} />
                  <span>
                    <strong>{r.nombre}</strong>
                    <small>{r.modelo}</small>
                  </span>
                  <Icono nombre="flecha" tamano={15} />
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="texto-suave">En este aparato no se conecta directo con otra pieza visible.</p>
        )}
      </section>
    </article>
  )
}

function Cajon({ abierto, alCerrar, children }) {
  const boton = useRef(null)
  useEffect(() => {
    if (!abierto) return
    boton.current?.focus()
    const tecla = (e) => e.key === 'Escape' && alCerrar()
    window.addEventListener('keydown', tecla)
    return () => window.removeEventListener('keydown', tecla)
  }, [abierto, alCerrar])

  return createPortal(
    <>
      <div className={`cajon-fondo ${abierto ? 'visible' : ''}`} onClick={alCerrar} aria-hidden="true" />
      <aside className={`cajon ${abierto ? 'abierto' : ''}`} aria-hidden={!abierto} aria-label="Ficha técnica" role="dialog">
        <button ref={boton} className="cajon-cerrar" onClick={alCerrar} aria-label="Cerrar ficha" tabIndex={abierto ? 0 : -1}>
          <Icono nombre="equis" tamano={20} />
        </button>
        {abierto && children}
      </aside>
    </>,
    document.body,
  )
}

export default function Componentes() {
  const lista = usePeticion(api.dispositivos)
  const [aparato, setAparato] = useState('torre_gamer')
  const datos = usePeticion(() => api.dispositivo(aparato), [aparato])
  const [texto, setTexto] = useState('')
  const [categoria, setCategoria] = useState('')
  const [vista, setVista] = useState('capas')
  const [seleccion, setSeleccion] = useState(null)
  const [cajon, setCajon] = useState(false)
  const [avance, setAvance] = useState({ aparato: false, ficha: false, arquitectura: false })
  const [comparar, setComparar] = useState(false)
  const todas = usePeticion(api.arquitecturas)
  const buscado = useRetraso(texto)

  const filtro = usePeticion(
    () => (buscado.length > 60 ? Promise.reject(new Error('Máximo 60 caracteres.')) : api.buscar(aparato, buscado.trim(), categoria)),
    [aparato, buscado, categoria],
  )

  useEffect(() => {
    if (buscado || categoria) setSeleccion(null)
  }, [buscado, categoria])

  const cambiarAparato = (id) => {
    setAvance((x) => ({ ...x, aparato: true }))
    setAparato(id)
    setSeleccion(null)
    setCajon(false)
  }

  const d = datos.datos
  const { relaciones, categoriasPieza, nombres } = useMemo(() => {
    const relaciones = {}
    const categoriasPieza = {}
    const nombres = {}
    for (const p of d?.piezas || []) {
      relaciones[p.id] = p.comunica_con
      categoriasPieza[p.id] = p.categoria
      nombres[p.id] = p.nombre
    }
    return { relaciones, categoriasPieza, nombres }
  }, [d])

  const filtrando = buscado.trim() !== '' || categoria !== ''
  const coincidencias = filtrando && filtro.datos ? new Set(filtro.datos.ids) : null

  const elegir = (id) => {
    setSeleccion(id)
    setCajon(true)
    setAvance((x) => ({ ...x, aparato: true, ficha: true }))
  }
  const pasoGuia = avance.arquitectura ? 3 : avance.ficha ? 2 : avance.aparato ? 1 : 0

  if (lista.cargando) return <Esqueleto alto={420} />
  if (lista.error) return <ErrorCarga error={lista.error} alRepetir={lista.recargar} />

  return (
    <div className="vista">
      <Cabecera
        etiqueta="Módulo 1"
        titulo="Explorador de componentes"
        texto="Elige un aparato y míralo desarmado en capas. Cada pieza muestra el modelo que trae ese aparato y con qué se comunica."
        color="menta"
        icono="cpu"
      />
      <Guia
        actual={pasoGuia}
        pasos={[
          { titulo: 'Elige un aparato', texto: 'Cada uno está construido distinto: compara una torre con una laptop o una consola.' },
          { titulo: 'Explora sus capas', texto: 'Toca una pieza para ver su modelo, qué hace y con qué se comunica.' },
          { titulo: 'Entiende su arquitectura', texto: 'Abajo te explicamos con dibujos cómo se clasifica ese aparato.' },
        ]}
      />

      <div className="aparatos" role="radiogroup" aria-label="Aparato">
        {lista.datos.dispositivos.map((x) => (
          <button key={x.id} role="radio" aria-checked={aparato === x.id} className={`aparato ${aparato === x.id ? 'activo' : ''}`} onClick={() => cambiarAparato(x.id)}>
            <span className="aparato-icono"><Icono nombre={x.icono} tamano={24} /></span>
            <span>
              <strong>{x.nombre}</strong>
              <small>{x.uso}</small>
            </span>
          </button>
        ))}
      </div>

      {datos.cargando && <Esqueleto alto={480} />}
      {datos.error && <ErrorCarga error={datos.error} alRepetir={datos.recargar} />}
      {d && !datos.cargando && (
        <>
          <div className="herramientas tarjeta">
            <label className="buscador">
              <Icono nombre="buscar" />
              <input
                type="search"
                placeholder={`Busca en ${d.nombre.toLowerCase()}: «ECC», «batería», «gráficos»…`}
                value={texto}
                maxLength={61}
                onChange={(e) => setTexto(e.target.value)}
                aria-label="Buscar pieza"
                aria-invalid={texto.length > 60}
              />
            </label>
            <label className="selector">
              <i className="selector-punto" style={{ background: categoria ? `var(--cat-${categoria})` : 'var(--borde-fuerte)' }} />
              <select value={categoria} onChange={(e) => setCategoria(e.target.value)} aria-label="Filtrar por categoría">
                <option value="">Todas las categorías</option>
                {Object.entries(d.categorias).map(([id, nombre]) => (
                  <option key={id} value={id}>{nombre}</option>
                ))}
              </select>
            </label>
            <div className="interruptor" role="tablist" aria-label="Vista">
              <button role="tab" aria-selected={vista === 'capas'} className={vista === 'capas' ? 'activo' : ''} onClick={() => setVista('capas')}>
                <Icono nombre="capas" tamano={17} /> Capas
              </button>
              <button role="tab" aria-selected={vista === 'lista'} className={vista === 'lista' ? 'activo' : ''} onClick={() => setVista('lista')}>
                <Icono nombre="apps" tamano={17} /> Lista
              </button>
            </div>
          </div>
          {texto.length > 60 && <p className="campo-error">La búsqueda puede tener máximo 60 caracteres.</p>}
          {filtro.error && texto.length <= 60 && <ErrorCarga error={filtro.error} alRepetir={filtro.recargar} />}
          {filtrando && filtro.datos && (
            <p className="resumen-filtro">
              {filtro.datos.total ? `${filtro.datos.total} pieza(s) coinciden.` : 'Ninguna pieza coincide.'}
              <button className="enlace" onClick={() => { setTexto(''); setCategoria('') }}>Ver todas</button>
            </p>
          )}

          {vista === 'capas' ? (
            <section className="tarjeta estudio">
              <div className="estudio-lienzo">
                <Capas seleccion={seleccion} relaciones={relaciones} categorias={categoriasPieza} coincidencias={coincidencias} ausentes={d.ausentes} alElegir={elegir} />
              </div>
              <div className="estudio-guia">
                <h2>Guía de capas</h2>
                <p className="texto-suave">Toca una pieza en el dibujo o aquí. Las piezas punteadas no existen en este aparato.</p>
                <ol className="guia-capas">
                  {[...CAPAS].reverse().map((c, i) => (
                    <li key={c.id}>
                      <span className="guia-num">{CAPAS.length - i}</span>
                      <div>
                        <strong>{c.nombre}</strong>
                        <div className="guia-piezas">
                          {PIEZAS_CAPA[c.id].map((id) =>
                            d.ausentes.includes(id) ? (
                              <span key={id} className="guia-pieza ausente">No tiene</span>
                            ) : (
                              <button
                                key={id}
                                className={`guia-pieza ${seleccion === id ? 'activa' : ''} ${coincidencias && !coincidencias.has(id) ? 'tenue' : ''}`}
                                style={{ '--c': `var(--cat-${categoriasPieza[id]})`, '--c-suave': `var(--cat-${categoriasPieza[id]}-suave)` }}
                                onClick={() => elegir(id)}
                              >
                                {nombres[id]}
                              </button>
                            ),
                          )}
                        </div>
                      </div>
                    </li>
                  ))}
                </ol>
                <div className="ficha-aparato">
                  <span className="etiqueta-cat" style={{ '--c': 'var(--menta-fuerte)' }}>En resumen</span>
                  <strong>{d.nombre} · {d.uso}</strong>
                  <div className="chips">
                    <span className="chip">{d.arquitectura.familia}</span>
                    <span className="chip">{d.arquitectura.isa}</span>
                    <span className="chip">{d.arquitectura.bits} bits</span>
                    <span className="chip">{d.resumen}</span>
                  </div>
                </div>
              </div>
            </section>
          ) : (
            <section className="tarjeta">
              {coincidencias && coincidencias.size === 0 ? (
                <Vacio titulo="Ninguna pieza coincide" texto="Prueba con otra palabra o elige «Todas las categorías».">
                  <button className="boton boton-secundario" onClick={() => { setTexto(''); setCategoria('') }}>Ver todas</button>
                </Vacio>
              ) : (
                <ul className="lista-piezas">
                  {d.piezas.filter((p) => !coincidencias || coincidencias.has(p.id)).map((p) => (
                    <li key={p.id}>
                      <button className="fila-pieza" style={{ '--c': `var(--cat-${p.categoria})`, '--c-suave': `var(--cat-${p.categoria}-suave)` }} onClick={() => elegir(p.id)}>
                        <span className="fila-pieza-icono"><Icono nombre={ICONO_PIEZA[p.id]} tamano={22} /></span>
                        <span className="fila-pieza-texto">
                          <strong>{p.nombre}</strong>
                          <small>{p.modelo}</small>
                        </span>
                        <span className="etiqueta-cat">{d.categorias[p.categoria]}</span>
                        <Icono nombre="flecha" tamano={16} />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}

          <section className="tarjeta seccion-arq" onMouseEnter={() => setAvance((x) => ({ ...x, arquitectura: true }))} onFocus={() => setAvance((x) => ({ ...x, arquitectura: true }))}>
            <div className="titulo-aparato">
              <div>
                <span className="etiqueta-cat" style={{ '--c': 'var(--menta-fuerte)' }}>Arquitectura del sistema</span>
                <h2>{d.nombre}: así se clasifica</h2>
              </div>
              <div className="fila-botones">
                <span className="pildora pildora-menta">{d.resumen}</span>
                <button className="boton boton-secundario" onClick={() => setComparar((v) => !v)}>
                  <Icono nombre="apps" tamano={17} /> {comparar ? 'Ocultar comparación' : 'Comparar los 5 aparatos'}
                </button>
              </div>
            </div>
            {comparar && todas.datos && <ComparaArquitecturas aparatos={todas.datos.aparatos} actual={aparato} />}
            <ExplicaArquitectura a={d.arquitectura} nombre={d.nombre} />
          </section>
        </>
      )}

      <SiguienteModulo actual="componentes" />

      <Cajon abierto={cajon && !!seleccion} alCerrar={() => setCajon(false)}>
        <Ficha aparato={aparato} id={seleccion} alElegir={elegir} />
      </Cajon>
    </div>
  )
}
