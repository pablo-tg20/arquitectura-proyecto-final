// api.js: todas las peticiones al backend pasan por aquí

const BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '')

export class FalloServidor extends Error {
  constructor(mensaje, sinConexion = false) {
    super(mensaje)
    this.sinConexion = sinConexion
  }
}

async function llamar(ruta, cuerpo) {
  let r
  try {
    r = await fetch(`${BASE}/api${ruta}`, cuerpo === undefined
      ? undefined
      : { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(cuerpo) })
  } catch {
    throw new FalloServidor('No hay conexión con el servidor de Silicio. ¿Está encendido el backend?', true)
  }
  const datos = await r.json().catch(() => null)
  if (!r.ok) throw new FalloServidor(datos?.error || `El servidor respondió con el código ${r.status}.`, r.status >= 500)
  return datos
}

const q = encodeURIComponent

export const api = {
  dispositivos: () => llamar('/dispositivos'),
  dispositivo: (id) => llamar(`/dispositivos/${q(id)}`),
  arquitecturas: () => llamar('/arquitecturas'),
  evaluarEquipo: (datos) => llamar('/ambientes/evaluar', datos),
  buscar: (id, texto, categoria) => llamar(`/dispositivos/${q(id)}/buscar?q=${q(texto)}&categoria=${q(categoria)}`),
  pieza: (id, pieza) => llamar(`/dispositivos/${q(id)}/piezas/${q(pieza)}`),

  mapa: () => llamar('/chipset/mapa'),
  trafico: (activas) => llamar('/chipset/trafico', { activas }),

  aplicaciones: () => llamar('/aplicaciones'),
  comparar: (ids) => llamar('/aplicaciones/comparar', { ids }),

  ambientes: () => llamar('/ambientes'),

  evaluacion: () => llamar('/evaluacion'),
  parejas: (parejas) => llamar('/evaluacion/parejas', { parejas }),
  caso: (caso, opcion) => llamar('/evaluacion/caso', { caso, opcion }),
  resultado: (parejas, casos) => llamar('/evaluacion/resultado', { parejas, casos }),
}
