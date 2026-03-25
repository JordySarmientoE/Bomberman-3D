import Phaser from 'phaser'
import { PreloadScene } from './scenes/PreloadScene'
import { GameScene } from './scenes/GameScene'
import { GameStartConfig } from '../types/game.types'

let game: Phaser.Game | null = null
let pendingConfig: GameStartConfig | null = null

export function startGame(containerId: string, config: GameStartConfig) {
  if (game) { game.destroy(true); game = null }
  pendingConfig = config

  game = new Phaser.Game({
    type: Phaser.AUTO,
    width: 13 * 48,
    height: 11 * 48,
    backgroundColor: '#16213e',
    parent: containerId,
    scene: [PreloadScene, GameScene],
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH,
    },
  })

  // Pasar config a GameScene cuando PreloadScene la inicie
  game.events.once(Phaser.Core.Events.READY, () => {
    // PreloadScene arranca automáticamente y llama scene.start('GameScene', config)
    // Necesitamos pasar la config via registry
    game!.registry.set('gameConfig', pendingConfig)
  })
}

export function destroyGame() {
  if (game) { game.destroy(true); game = null }
}
