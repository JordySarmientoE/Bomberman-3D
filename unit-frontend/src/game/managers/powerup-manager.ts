import { GridPosition, PowerUpType, PlayerState } from '../../types/game.types'

interface PowerUpOnMap {
  position: GridPosition
  type: PowerUpType
}

const POWERUP_TYPES: PowerUpType[] = ['BOMB_RANGE', 'BOMB_COUNT', 'SPEED']

export class PowerUpManager {
  private powerUps: PowerUpOnMap[] = []

  spawnAt(position: GridPosition, probability: number): void {
    if (Math.random() > probability) return
    const type = POWERUP_TYPES[Math.floor(Math.random() * POWERUP_TYPES.length)]!
    this.powerUps.push({ position, type })
  }

  collect(position: GridPosition, player: PlayerState): PowerUpType | null {
    const idx = this.powerUps.findIndex(p => p.position.x === position.x && p.position.y === position.y)
    if (idx === -1) return null
    const [pu] = this.powerUps.splice(idx, 1) as [PowerUpOnMap]
    this.applyToPlayer(pu.type, player)
    return pu.type
  }

  private applyToPlayer(type: PowerUpType, player: PlayerState): void {
    switch (type) {
      case 'BOMB_RANGE':
        player.bombRange = Math.min(player.bombRange + 1, 5)
        break
      case 'BOMB_COUNT':
        player.maxBombs = Math.min(player.maxBombs + 1, 3)
        break
      case 'SPEED':
        player.speed = Math.min(player.speed + 0.5, 4)
        break
    }
  }

  update(_deltaMs: number, _players: PlayerState[]): void {}

  getPowerUps(): PowerUpOnMap[] {
    return [...this.powerUps]
  }
}
