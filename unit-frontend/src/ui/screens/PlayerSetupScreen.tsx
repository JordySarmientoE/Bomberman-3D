import React, { useState } from 'react'
import { GameStartConfig } from '../../types/game.types'
import './PlayerSetupScreen.scss'

interface Props {
  onStart: (config: GameStartConfig) => void
  onBack: () => void
}

export const PlayerSetupScreen: React.FC<Props> = ({ onStart, onBack }) => {
  const [playerCount, setPlayerCount] = useState<1 | 2>(1)
  const [alias1, setAlias1] = useState('')
  const [alias2, setAlias2] = useState('')

  const handleStart = () => {
    if (!alias1.trim()) return
    const config: GameStartConfig = playerCount === 1
      ? { playerCount: 1, aliases: [alias1.trim()] }
      : { playerCount: 2, aliases: [alias1.trim(), alias2.trim() || 'Jugador 2'] }
    onStart(config)
  }

  return (
    <div className="player-setup">
      <h2>Configurar Partida</h2>
      <div className="player-setup__mode">
        <button className={playerCount === 1 ? 'active' : ''} onClick={() => setPlayerCount(1)}>1 Jugador</button>
        <button className={playerCount === 2 ? 'active' : ''} onClick={() => setPlayerCount(2)}>2 Jugadores</button>
      </div>
      <input
        data-testid="setup-alias-player1-input"
        placeholder="Alias Jugador 1"
        value={alias1}
        onChange={e => setAlias1(e.target.value)}
        maxLength={20}
      />
      {playerCount === 2 && (
        <input
          data-testid="setup-alias-player2-input"
          placeholder="Alias Jugador 2"
          value={alias2}
          onChange={e => setAlias2(e.target.value)}
          maxLength={20}
        />
      )}
      <div className="player-setup__actions">
        <button onClick={onBack}>Volver</button>
        <button data-testid="setup-start-button" onClick={handleStart} disabled={!alias1.trim()}>
          Iniciar
        </button>
      </div>
    </div>
  )
}
