// Inicio.jsx: bienvenida, recorrido sugerido y acceso libre a los 5 módulos

import { MODULOS } from '../modulos'
import Icono from '../ui/Icono'
import Chip3D from '../ui/Chip3D'

const APRENDES = {
  componentes: 'Qué hace cada pieza y cómo se clasifica la arquitectura de un aparato.',
  chipset: 'Cómo viajan los datos y por qué el chipset puede volverse un cuello de botella.',
  aplicaciones: 'Qué recursos consume cada tipo de programa.',
  ambientes: 'A armar un equipo para un lugar y compararlo con una propuesta.',
  evaluacion: 'A comprobar lo que aprendiste con parejas y casos.',
}

// Etiquetas de vidrio que flotan alrededor del chip
const FLOTANTES = [
  { icono: 'cpu', texto: '12 piezas', sub: 'por dentro', color: 'menta', clase: 'f1' },
  { icono: 'buses', texto: '11 buses', sub: 'en el chipset', color: 'lavanda', clase: 'f2' },
  { icono: 'apps', texto: '6 programas', sub: 'medidos', color: 'coral', clase: 'f3' },
  { icono: 'edificio', texto: '6 lugares', sub: 'para equipar', color: 'mantequilla', clase: 'f4' },
]

export default function Inicio() {
  return (
    <div className="inicio">
      <section className="saludo">
        <div className="saludo-aurora" aria-hidden="true"><i /><i /><i /><i /></div>
        <div className="saludo-texto">
          <span className="saludo-chip">Proyecto final · Arquitectura de Computadoras</span>
          <h1>
            Hola <span className="saludo-mano" aria-hidden="true">👋</span> <br />
            ¿Qué quieres <span className="texto-arcoiris">explorar</span> hoy?
          </h1>
          <p>
            Silicio es un laboratorio para ver por dentro distintos aparatos, seguir el viaje de los datos, medir qué
            le piden los programas al hardware y armar el equipo correcto para cada lugar.
          </p>
          <div className="fila-botones">
            <a className="boton boton-principal" href="#/componentes">
              Empezar el recorrido <Icono nombre="flecha" tamano={18} />
            </a>
            <a className="boton boton-secundario" href="#/evaluacion">Ir directo al reto</a>
          </div>
          <ul className="saludo-modulos">
            {MODULOS.map((m) => (
              <li key={m.ruta} style={{ '--c': `var(--${m.color})` }} title={m.nombre}>
                <Icono nombre={m.icono} tamano={18} />
              </li>
            ))}
            <li className="saludo-modulos-texto">5 módulos interactivos</li>
          </ul>
        </div>
        <div className="saludo-arte" aria-hidden="true">
          <Chip3D />
          {FLOTANTES.map((f) => (
            <div key={f.clase} className={`flotante ${f.clase}`} style={{ '--c': `var(--${f.color})`, '--cf': `var(--${f.color}-fuerte)` }}>
              <span><Icono nombre={f.icono} tamano={18} /></span>
              <div><strong>{f.texto}</strong><small>{f.sub}</small></div>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="subtitulo-seccion">Recorrido sugerido</h2>
        <ol className="ruta">
          {MODULOS.map((m, i) => (
            <li key={m.ruta} style={{ listStyle: 'none' }}>
              <a className="ruta-paso" href={`#/${m.ruta}`} style={{ '--c': `var(--${m.color}-fuerte)` }}>
                <span className="ruta-icono"><Icono nombre={m.icono} tamano={22} /></span>
                <strong>{i + 1}. {m.nombre}</strong>
                <small>{APRENDES[m.ruta]}</small>
              </a>
            </li>
          ))}
        </ol>
      </section>

      <section className="bento" aria-label="Módulos">
        {MODULOS.map((m, i) => (
          <a
            key={m.ruta}
            href={`#/${m.ruta}`}
            className={`bento-tarjeta bento-${i}`}
            style={{ '--modulo': `var(--${m.color}-fuerte)`, '--modulo-suave': `var(--${m.color}-suave)` }}
          >
            <span className="bento-burbuja" aria-hidden="true" />
            <span className="bento-icono">
              <Icono nombre={m.icono} tamano={i === 0 ? 30 : 24} />
            </span>
            <span className="bento-numero">Módulo {i + 1}</span>
            <h2>{m.nombre}</h2>
            <p>{m.descripcion}</p>
            {i === 0 && (
              <div className="bento-piezas" aria-hidden="true">
                {[['videojuegos', 'Torre gamer'], ['teclado', 'Laptop ultraligera'], ['oficina', 'Mini PC'], ['centro_datos', 'Servidor de rack'], ['videojuegos', 'Consola portátil']].map(([ic, t]) => (
                  <span key={t}><Icono nombre={ic} tamano={16} /> {t}</span>
                ))}
              </div>
            )}
            <span className="bento-meta">
              Entrar <Icono nombre="flecha" tamano={16} />
            </span>
          </a>
        ))}

        <div className="bento-tarjeta bento-consejo">
          <span className="bento-numero">Consejo</span>
          <h2>Puedes saltar entre módulos</h2>
          <p>El recorrido es una sugerencia. Cada módulo te dice paso a paso qué hacer y al final te lleva al siguiente.</p>
        </div>
      </section>
    </div>
  )
}
