import { BombState, BlockType, GridPosition } from '../../types/game.types'

let _counter = 0
const generateId = () => `bomb-${++_counter}`

export type ExplosionCallback = (cells: GridPosition[], ownerId: string) => void

export class BombManager {
  private bombs: Map<string, BombState> = new Map()
  private onExplosion: ExplosionCallback

  constructor(onExplosion: ExplosionCallback) {
    this.onExplosion = onExplosion
  }

  placeBomb(owner: string, position: GridPosition, range: number): string | null {
    const occupied = [...this.bombs.values()].some(
      (b) => b.position.x === position.x && b.position.y === position.y,
    )
    if (occupied) return null
    void owner
    return this.placeBombForced(owner, position, range)
  }

  placeBombForced(owner: string, position: GridPosition, range: number, fuseMs = 3000): string {
    const id = generateId()
    this.bombs.set(id, { id, owner, position, range, fuseRemainingMs: fuseMs })
    return id
  }

  update(deltaMs: number, getBlock: (x: number, y: number) => BlockType): void {
    for (const [id, bomb] of this.bombs) {
      bomb.fuseRemainingMs -= deltaMs
      if (bomb.fuseRemainingMs <= 0) {
        this.detonate(id, bomb, getBlock)
      }
    }
  }

  private detonate(id: string, bomb: BombState, getBlock: (x: number, y: number) => BlockType): void {
    this.bombs.delete(id)
    const cells = this.calculateExplosionCells(bomb, getBlock)
    this.onExplosion(cells, bomb.owner)

    // Reacción en cadena
    for (const [otherId, other] of this.bombs) {
      if (cells.some(c => c.x === other.position.x && c.y === other.position.y)) {
        other.fuseRemainingMs = 0
        this.detonate(otherId, other, getBlock)
      }
    }
  }

  calculateExplosionCells(bomb: BombState, getBlock: (x: number, y: number) => BlockType): GridPosition[] {
    const cells: GridPosition[] = [bomb.position]
    const directions: GridPosition[] = [{ x: 1, y: 0 }, { x: -1, y: 0 }, { x: 0, y: 1 }, { x: 0, y: -1 }]

    for (const dir of directions) {
      for (let i = 1; i <= bomb.range; i++) {
        const cell = { x: bomb.position.x + dir.x * i, y: bomb.position.y + dir.y * i }
        const block = getBlock(cell.x, cell.y)
        if (block === 'WALL') break
        cells.push(cell)
        if (block === 'DESTRUCTIBLE') break
      }
    }
    return cells
  }

  getActiveBombsFor(owner: string): number {
    return [...this.bombs.values()].filter(b => b.owner === owner).length
  }

  getBombs(): BombState[] {
    return [...this.bombs.values()]
  }
}
