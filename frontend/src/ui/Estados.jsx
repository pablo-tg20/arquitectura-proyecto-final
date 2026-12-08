// Estados.jsx: piezas para carga, error, vacío y avisos

import Icono from './Icono'

export function Esqueleto({ alto = 120, filas = 1 }) {
  return (
    <div className="esqueleto-grupo" aria-busy="true" aria-label="Cargando">
      {Array.from({ length: filas }).map((_, i) => (
        <div key={i} className="esqueleto" style={{ height: alto }} />
      ))}
    </div>
  )
}

export function ErrorCarga({ error, alRepetir }) {
  return (
    <div className="estado estado-error" role="alert">
      <span className="estado-icono">
        <Icono nombre="alerta" tamano={26} />
      </span>
      <div>
        <h3>{error?.sinConexion ? "Sin conexión con el servidor" : "No se pudo completar"}</h3>
        <p>{error?.message}</p>
      </div>
      {alRepetir && (
        <button className="boton boton-secundario" onClick={alRepetir}>
          <Icono nombre="reiniciar" tamano={18} /> Volver a intentar
        </button>
      )}
    </div>
  )
}

export function Vacio({ icono = 'buscar', titulo, texto, children }) {
  return (
    <div className="estado estado-vacio">
      <span className="estado-icono">
        <Icono nombre={icono} tamano={26} />
      </span>
      <div>
        <h3>{titulo}</h3>
        {texto && <p>{texto}</p>}
      </div>
      {children}
    </div>
  )
}

export function Aviso({ tipo = 'info', children }) {
  const icono = { info: 'info', error: 'alerta', exito: 'check', aviso: 'alerta' }[tipo]
  return (
    <div className={`aviso aviso-${tipo}`} role={tipo === 'error' ? 'alert' : 'status'}>
      <Icono nombre={icono} tamano={18} />
      <span>{children}</span>
    </div>
  )
}

export function Cabecera({ etiqueta, titulo, texto, color, icono, children }) {
  return (
    <header className="cabecera" style={{ '--modulo': `var(--${color}-fuerte)`, '--modulo-suave': `var(--${color}-suave)` }}>
      <span className="cabecera-icono">
        <Icono nombre={icono} tamano={26} />
      </span>
      <div className="cabecera-texto">
        <span className="cabecera-etiqueta">{etiqueta}</span>
        <h1>{titulo}</h1>
        <p>{texto}</p>
      </div>
      {children && <div className="cabecera-extra">{children}</div>}
    </header>
  )
}
