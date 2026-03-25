import React from 'react'
import './MainMenuScreen.scss'

interface Props {
  onPlay: () => void
  onRanking: () => void
}

export const MainMenuScreen: React.FC<Props> = ({ onPlay, onRanking }) => (
  <div className="main-menu">
    <h1 className="main-menu__title">💣 Bomberman</h1>
    <div className="main-menu__buttons">
      <button data-testid="main-menu-play-button" className="btn btn--primary" onClick={onPlay}>
        Jugar
      </button>
      <button data-testid="main-menu-ranking-button" className="btn btn--secondary" onClick={onRanking}>
        Ranking
      </button>
    </div>
  </div>
)
