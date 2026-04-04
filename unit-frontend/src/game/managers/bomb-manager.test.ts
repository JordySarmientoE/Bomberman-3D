import { describe, it, expect, vi } from 'vitest'
import { BombManager } from './bomb-manager'
import { BlockType, GridPosition } from '../../types/game.types'

const emptyMap = (_x: number, _y: number): BlockType => 'EMPTY'
const wallAt = (wx: number, wy: number) => (x: number, y: number): BlockType =>
  x === wx && y === wy ? 'WALL' : 'EMPTY'

describe('BombManager', () => {
  it('calcula celdas de explosión en cruz', () => {
    const cb = vi.fn()
    const bm = new BombManager(cb)
    const bomb = { id: '1', owner: 'p1', position: { x: 5, y: 5 }, range: 2, fuseRemainingMs: 0 }
    const cells = bm.calculateExplosionCells(bomb, emptyMap)
    expect(cells).toContainEqual({ x: 5, y: 5 })
    expect(cells).toContainEqual({ x: 6, y: 5 })
    expect(cells).toContainEqual({ x: 7, y: 5 })
    expect(cells).toContainEqual({ x: 4, y: 5 })
    expect(cells).toContainEqual({ x: 5, y: 6 })
  })

  it('la explosión se detiene en WALL', () => {
    const cb = vi.fn()
    const bm = new BombManager(cb)
    const bomb = { id: '1', owner: 'p1', position: { x: 5, y: 5 }, range: 3, fuseRemainingMs: 0 }
    const cells = bm.calculateExplosionCells(bomb, wallAt(7, 5))
    expect(cells).not.toContainEqual({ x: 8, y: 5 })
    expect(cells).not.toContainEqual({ x: 7, y: 5 })
  })

  it('detona al llegar a 0 el fusible', () => {
    const cb = vi.fn()
    const bm = new BombManager(cb)
    bm.placeBombForced('p1', { x: 3, y: 3 }, 1, 100)
    bm.update(100, emptyMap)
    expect(cb).toHaveBeenCalledTimes(1)
  })

  it('cuenta bombas activas por propietario', () => {
    const bm = new BombManager(vi.fn())
    bm.placeBombForced('p1', { x: 1, y: 1 }, 1, 5000)
    bm.placeBombForced('p1', { x: 2, y: 1 }, 1, 5000)
    expect(bm.getActiveBombsFor('p1')).toBe(2)
    expect(bm.getActiveBombsFor('p2')).toBe(0)
  })

  it('no permite apilar bombas en la misma celda', () => {
    const bm = new BombManager(vi.fn())
    const first = bm.placeBombForced('p1', { x: 1, y: 1 }, 2, 5000)
    expect(first).toBeTruthy()

    const duplicate = bm.placeBomb('p2', { x: 1, y: 1 }, 2)
    expect(duplicate).toBeNull()
  })

  it('reacción en cadena: bomba en rango de explosión detona', () => {
    const cb = vi.fn()
    const bm = new BombManager(cb)
    bm.placeBombForced('p1', { x: 5, y: 5 }, 2, 100)
    bm.placeBombForced('p2', { x: 6, y: 5 }, 1, 9999) // en rango de la primera
    bm.update(100, emptyMap)
    expect(cb).toHaveBeenCalledTimes(2)
  })
})
