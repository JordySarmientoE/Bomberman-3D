import { describe, it, expect, vi } from 'vitest'
import { PowerUpManager } from './powerup-manager'
import { PlayerState } from '../../types/game.types'

const makePlayer = (): PlayerState => ({
  id: 1, position: { x: 0, y: 0 }, lives: 3,
  maxBombs: 1, activeBombs: 0, bombRange: 1,
  speed: 2, hasShield: false, shieldRemainingMs: 0, isAlive: true,
})

describe('PowerUpManager', () => {
  it('aplica BOMB_RANGE al jugador', () => {
    const pm = new PowerUpManager()
    const player = makePlayer()
    vi.spyOn(Math, 'random').mockReturnValueOnce(0).mockReturnValueOnce(0) // spawn + tipo BOMB_RANGE
    pm.spawnAt({ x: 3, y: 3 }, 1)
    pm.collect({ x: 3, y: 3 }, player)
    expect(player.bombRange).toBe(2)
    vi.restoreAllMocks()
  })

  it('no spawna si random > probability', () => {
    const pm = new PowerUpManager()
    vi.spyOn(Math, 'random').mockReturnValue(0.9)
    pm.spawnAt({ x: 1, y: 1 }, 0.5)
    expect(pm.getPowerUps()).toHaveLength(0)
    vi.restoreAllMocks()
  })

  it('retorna null si no hay power-up en la celda', () => {
    const pm = new PowerUpManager()
    const player = makePlayer()
    const result = pm.collect({ x: 5, y: 5 }, player)
    expect(result).toBeNull()
  })

  it('expira el escudo tras el tiempo configurado', () => {
    const pm = new PowerUpManager()
    const player = makePlayer()
    player.hasShield = true
    player.shieldRemainingMs = 100
    ;(pm as unknown as { shieldTimers: Map<number, number> }).shieldTimers.set(1, 100)
    pm.update(150, [player])
    expect(player.hasShield).toBe(false)
  })
})
