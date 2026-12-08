// Confeti.jsx · Lluvia de confeti en un <canvas> encima de la página. Cambia «disparo» para lanzar otra ráfaga.

import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'

const COLORES = ['#14c8b2', '#3d9bff', '#9d7bff', '#ff5fa8', '#ff7a59', '#ffc233', '#7ed957']

export default function Confeti({ disparo }) {
  const lienzo = useRef(null)

  useEffect(() => {
    if (!disparo) return
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
    const c = lienzo.current
    const ctx = c.getContext('2d')
    const escala = window.devicePixelRatio || 1
    const ajustar = () => {
      c.width = window.innerWidth * escala
      c.height = window.innerHeight * escala
      ctx.setTransform(escala, 0, 0, escala, 0, 0)
    }
    ajustar()
    window.addEventListener('resize', ajustar)

    const w = window.innerWidth
    const h = window.innerHeight
    const piezas = []
    // Dos cañones desde las esquinas de abajo y una lluvia desde arriba
    for (let i = 0; i < 260; i++) {
      const lado = i % 3
      const desdeArriba = lado === 2
      const ang = desdeArriba ? Math.PI / 2 : (lado === 0 ? -Math.PI / 3 : -2 * Math.PI / 3) + (Math.random() - 0.5) * 0.7
      const vel = desdeArriba ? 2 + Math.random() * 3 : 13 + Math.random() * 9
      piezas.push({
        x: desdeArriba ? Math.random() * w : lado === 0 ? -10 : w + 10,
        y: desdeArriba ? -20 - Math.random() * h * 0.5 : h * 0.85,
        vx: Math.cos(ang) * vel,
        vy: Math.sin(ang) * vel,
        giro: Math.random() * Math.PI,
        vgiro: (Math.random() - 0.5) * 0.35,
        tam: 6 + Math.random() * 7,
        color: COLORES[i % COLORES.length],
        forma: i % 4, // 0-1 papel, 2 círculo, 3 tira
        vida: 0,
      })
    }

    let cuadro
    const inicio = performance.now()
    const dibujar = (t) => {
      ctx.clearRect(0, 0, w, h)
      let vivas = 0
      for (const p of piezas) {
        p.vida++
        p.vx *= 0.985
        p.vy = p.vy * 0.985 + 0.32
        p.x += p.vx + Math.sin((p.vida + p.tam) / 12) * 0.6
        p.y += p.vy
        p.giro += p.vgiro
        if (p.y > h + 30) continue
        vivas++
        ctx.save()
        ctx.translate(p.x, p.y)
        ctx.rotate(p.giro)
        ctx.fillStyle = p.color
        ctx.globalAlpha = Math.max(0, Math.min(1, 1 - (t - inicio - 4200) / 1200))
        const ancho = p.tam * Math.abs(Math.cos(p.vida / 8)) + 1
        if (p.forma === 2) { ctx.beginPath(); ctx.arc(0, 0, p.tam / 2.4, 0, Math.PI * 2); ctx.fill() }
        else if (p.forma === 3) ctx.fillRect(-ancho / 2, -p.tam, ancho * 0.5, p.tam * 2)
        else ctx.fillRect(-ancho / 2, -p.tam / 3, ancho, p.tam * 0.66)
        ctx.restore()
      }
      if (vivas && t - inicio < 5600) cuadro = requestAnimationFrame(dibujar)
      else ctx.clearRect(0, 0, w, h)
    }
    cuadro = requestAnimationFrame(dibujar)
    return () => {
      cancelAnimationFrame(cuadro)
      window.removeEventListener('resize', ajustar)
      ctx.clearRect(0, 0, c.width, c.height)
    }
  }, [disparo])

  return createPortal(<canvas ref={lienzo} className="confeti" aria-hidden="true" />, document.body)
}
