// Guia.jsx: pasos de cada módulo (resalta el que toca ahora) y enlace al módulo que sigue

import { MODULOS } from '../modulos'
import Icono from './Icono'

export function Guia({ pasos, actual }) {
  return (
    <ol className="guia-modulo" style={{ '--n': pasos.length }} aria-label="Cómo usar este módulo">
      {pasos.map((p, i) => (
        <li key={p.titulo} className={`guia-paso ${i === actual ? 'actual' : i < actual ? 'hecho' : ''}`} aria-current={i === actual ? 'step' : undefined}>
          <span className="guia-paso-num">{i < actual ? <Icono nombre="check" tamano={15} grosor={3} /> : i + 1}</span>
          <div>
            <strong>{p.titulo}</strong>
            <small>{p.texto}</small>
          </div>
        </li>
      ))}
    </ol>
  )
}

export function SiguienteModulo({ actual, terminado = false }) {
  const i = MODULOS.findIndex((m) => m.ruta === actual)
  const ant = MODULOS[i - 1]
  const sig = MODULOS[i + 1]
  const destino = sig
    ? { href: `#/${sig.ruta}`, color: sig.color, icono: sig.icono, eyebrow: `Siguiente · módulo ${i + 2} de ${MODULOS.length}`, titulo: sig.nombre, texto: sig.descripcion, boton: `Ir a ${sig.nombre}` }
    : terminado
      ? { href: '#/', color: 'menta', icono: 'trofeo', eyebrow: '¡Terminaste el recorrido!', titulo: 'Excelente trabajo', texto: 'Ya pasaste por los cinco módulos. Puedes volver al inicio o repetir el que quieras.', boton: 'Volver al inicio' }
      : { href: '#/', color: 'menta', icono: 'inicio', eyebrow: `Último módulo · ${MODULOS.length} de ${MODULOS.length}`, titulo: 'Termina el reto para ver tu reporte', texto: 'Al terminar verás tu puntaje, tu credencial y tus logros. También puedes volver al inicio.', boton: 'Volver al inicio' }

  return (
    <nav className="navegacion-modulos" aria-label="Navegación entre módulos">
      {ant ? (
        <a className="modulo-anterior" href={`#/${ant.ruta}`} style={{ '--c': `var(--${ant.color}-fuerte)` }}>
          <Icono nombre="atras" tamano={18} />
          <span className="modulo-anterior-icono"><Icono nombre={ant.icono} tamano={20} /></span>
          <span>
            <small>Anterior</small>
            <strong>{ant.nombre}</strong>
          </span>
        </a>
      ) : (
        <a className="modulo-anterior" href="#/" style={{ '--c': 'var(--tinta)' }}>
          <Icono nombre="atras" tamano={18} />
          <span className="modulo-anterior-icono"><Icono nombre="inicio" tamano={20} /></span>
          <span>
            <small>Regresar</small>
            <strong>Inicio</strong>
          </span>
        </a>
      )}

      <a className="modulo-siguiente" href={destino.href} style={{ '--a': `var(--${destino.color})`, '--b': `var(--${destino.color}-fuerte)` }}>
        <span className="burbuja-deco b1" aria-hidden="true" />
        <span className="burbuja-deco b2" aria-hidden="true" />
        <span className="burbuja-deco b3" aria-hidden="true" />
        <span className="modulo-siguiente-icono"><Icono nombre={destino.icono} tamano={30} /></span>
        <span className="modulo-siguiente-texto">
          <small>{destino.eyebrow}</small>
          <strong>{destino.titulo}</strong>
          <span>{destino.texto}</span>
          <span className="progreso-recorrido" aria-label={`Vas en el módulo ${i + 1} de ${MODULOS.length}`}>
            {MODULOS.map((m, k) => <i key={m.ruta} className={k <= i ? 'hecho' : ''} />)}
          </span>
        </span>
        <span className="modulo-siguiente-boton">{destino.boton} <Icono nombre="flecha" tamano={18} /></span>
      </a>
    </nav>
  )
}
