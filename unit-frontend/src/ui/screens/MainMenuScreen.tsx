import React, { useEffect, useRef } from 'react'
import './MainMenuScreen.scss'

interface Props {
  onPlay: () => void
  onRanking: () => void
}

export const MainMenuScreen: React.FC<Props> = ({ onPlay, onRanking }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  // Partículas de fondo animadas
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    canvas.width = window.innerWidth
    canvas.height = window.innerHeight

    const particles = Array.from({ length: 60 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 2 + 0.5,
      vx: (Math.random() - 0.5) * 0.4,
      vy: -Math.random() * 0.6 - 0.2,
      alpha: Math.random() * 0.5 + 0.2,
    }))

    let frame: number
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      for (const p of particles) {
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(233,69,96,${p.alpha})`
        ctx.fill()
        p.x += p.vx
        p.y += p.vy
        if (p.y < -4) { p.y = canvas.height + 4; p.x = Math.random() * canvas.width }
      }
      frame = requestAnimationFrame(draw)
    }
    draw()
    return () => cancelAnimationFrame(frame)
  }, [])

  return (
    <div className="main-menu">
      <canvas ref={canvasRef} className="main-menu__bg" />

      <div className="main-menu__content">
        <div className="main-menu__logo">
          <span className="main-menu__bomb">💣</span>
          <h1 className="main-menu__title">BOMBERMAN</h1>
          <p className="main-menu__subtitle">3D Edition</p>
        </div>

        <div className="main-menu__buttons">
          <button
            data-testid="main-menu-play-button"
            className="menu-btn menu-btn--play"
            onClick={onPlay}
          >
            <span className="menu-btn__icon">▶</span>
            Jugar
          </button>
          <button
            data-testid="main-menu-ranking-button"
            className="menu-btn menu-btn--rank"
            onClick={onRanking}
          >
            <span className="menu-btn__icon">🏆</span>
            Ranking
          </button>
        </div>

        <p className="main-menu__controls">
          WASD · Mover &nbsp;|&nbsp; Espacio · Bomba
        </p>
      </div>
    </div>
  )
}
