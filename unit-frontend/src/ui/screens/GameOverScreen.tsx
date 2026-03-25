import React from 'react'
import { GameResult } from '../../types/game.types'
import './GameOverScreen.scss'

interface Props {
  result: GameResult
  onRetry: () => void
  onMenu: () => void
}

export const GameOverScreen: React.FC<Props> = ({ result, onRetry, onMenu }) => (
  <div className="game-over">
    <h2 className="game-over__title">{result.won ? '🏆 ¡Victoria!' : '💀 Game Over'}</h2>
    <p>Jugador: <strong>{result.alias}</strong></p>
    <p>Puntuación: <strong>{result.score}</strong></p>
    <p>Nivel alcanzado: <strong>{result.level}</strong></p>
    <div className="game-over__actions">
      <button data-testid="gameover-retry-button" onClick={onRetry}>Reintentar</button>
      <button data-testid="gameover-menu-button" onClick={onMenu}>Menú Principal</button>
    </div>
  </div>
)
