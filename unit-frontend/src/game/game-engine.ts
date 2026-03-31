import { GameScene3D } from './scenes/GameScene3D'
import { GameStartConfig } from '../types/game.types'

let currentGame: GameScene3D | null = null

export function startGame(containerId: string, config: GameStartConfig) {
  if (currentGame) {
    currentGame.destroy()
    currentGame = null
  }

  const container = document.getElementById(containerId)
  if (!container) {
    console.error(`[GameEngine] No se encontró el contenedor #${containerId}`)
    return
  }

  currentGame = new GameScene3D(container, config)
}

export function destroyGame() {
  if (currentGame) {
    currentGame.destroy()
    currentGame = null
  }
}
