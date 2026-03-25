import React from 'react'
import { useGameStore } from '../../store/game.store'
import './HUDOverlay.scss'

export const HUDOverlay: React.FC = () => {
  const { score, level, players } = useGameStore()

  return (
    <div className="hud">
      <div className="hud__center">
        <span data-testid="hud-score">Puntos: {score}</span>
        <span>Nivel: {level}</span>
      </div>
      <div className="hud__players">
        {players.map(p => (
          <div key={p.id} className="hud__player">
            <span>P{p.id}</span>
            <span data-testid={`hud-lives-player${p.id}`}>❤️ {p.lives}</span>
            <span>💣 {p.maxBombs - p.activeBombs}</span>
            {p.hasShield && <span>🛡️</span>}
          </div>
        ))}
      </div>
    </div>
  )
}
