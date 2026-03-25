import React, { useState, useEffect } from 'react'
import { MainMenuScreen } from './ui/screens/MainMenuScreen'
import { PlayerSetupScreen } from './ui/screens/PlayerSetupScreen'
import { GameOverScreen } from './ui/screens/GameOverScreen'
import { RankingScreen } from './ui/screens/RankingScreen'
import { HUDOverlay } from './ui/hud/HUDOverlay'
import { startGame, destroyGame } from './game/game-engine'
import { GameStartConfig, GameResult } from './types/game.types'

type Screen = 'menu' | 'setup' | 'game' | 'gameover' | 'ranking'

export const App: React.FC = () => {
  const [screen, setScreen] = useState<Screen>('menu')
  const [gameConfig, setGameConfig] = useState<GameStartConfig | null>(null)
  const [gameResult, setGameResult] = useState<GameResult | null>(null)

  // Escuchar evento de fin de partida desde Phaser
  useEffect(() => {
    const handler = (e: Event) => {
      const result = (e as CustomEvent<GameResult>).detail
      setGameResult(result)
      setScreen('gameover')
      destroyGame()
    }
    window.addEventListener('game:end', handler)
    return () => window.removeEventListener('game:end', handler)
  }, [])

  // Arrancar Phaser cuando entramos a la pantalla de juego
  useEffect(() => {
    if (screen === 'game' && gameConfig) {
      // Pequeño delay para que el div #game-container esté en el DOM
      const t = setTimeout(() => startGame('game-container', gameConfig), 50)
      return () => clearTimeout(t)
    }
    if (screen !== 'game') {
      destroyGame()
    }
  }, [screen, gameConfig])

  const handleStart = (config: GameStartConfig) => {
    setGameConfig(config)
    setScreen('game')
  }

  return (
    <>
      {screen === 'menu' && (
        <MainMenuScreen onPlay={() => setScreen('setup')} onRanking={() => setScreen('ranking')} />
      )}
      {screen === 'setup' && (
        <PlayerSetupScreen onStart={handleStart} onBack={() => setScreen('menu')} />
      )}
      {screen === 'game' && (
        <div style={{ position: 'relative', width: '100vw', height: '100vh', background: '#16213e', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div id="game-container" style={{ width: `${13 * 48}px`, height: `${11 * 48}px` }} />
          <HUDOverlay />
        </div>
      )}
      {screen === 'gameover' && gameResult && (
        <GameOverScreen
          result={gameResult}
          onRetry={() => { setScreen('setup') }}
          onMenu={() => setScreen('menu')}
        />
      )}
      {screen === 'ranking' && (
        <RankingScreen onBack={() => setScreen('menu')} />
      )}
    </>
  )
}
