import { ThreeRenderer } from '../renderer/ThreeRenderer'
import { BombManager } from '../managers/bomb-manager'
import { LevelManager } from '../managers/level-manager'
import { PowerUpManager } from '../managers/powerup-manager'
import { useGameStore } from '../../store/game.store'
import { submitScore } from '../../services/score-api.client'
import { playFootstep, playBombPlace, playExplosion, playHit } from '../audio/SoundManager'
import {
  BlockType, GridPosition, PlayerState, EnemyState,
  LevelConfig, GameStartConfig, PowerUpType,
} from '../../types/game.types'

const COLS = 19
const ROWS = 15

interface KeyMap {
  up: string; down: string; left: string; right: string; bomb: string
}

interface PlayerLocal {
  state: PlayerState
  entityId: string
  keys: KeyMap
  moveTimer: number
  moveRepeatTimer: number
  lastDir: { dx: number; dy: number } | null
  inputBasis: { x: number; z: number } | null
  inputSignature: string
  bombPressed: boolean
}

interface EnemyLocal {
  state: EnemyState
  entityId: string
  aiTimer: number
  lastBombPosition: GridPosition | null
  bombRange: number
  escapePath: Array<{ dx: number; dy: number }>
}

const PLAYER_KEYS: KeyMap[] = [
  { up: 'KeyW', down: 'KeyS', left: 'KeyA', right: 'KeyD', bomb: 'Space' },
  { up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight', bomb: 'Enter' },
]

export class GameScene3D {
  private renderer: ThreeRenderer
  private container: HTMLElement
  private config: GameStartConfig
  private levelManager = new LevelManager()
  private bombManager!: BombManager
  private powerUpManager!: PowerUpManager
  private levelConfig!: LevelConfig
  private grid: BlockType[][] = []
  private players: PlayerLocal[] = []
  private enemies: EnemyLocal[] = []
  private puMap: Map<string, PowerUpType> = new Map() // "x,z" → type
  private score = 0
  private gameOver = false
  private keysDown: Set<string> = new Set()
  private handleKeyDown = (e: KeyboardEvent) => this.keysDown.add(e.code)
  private handleKeyUp = (e: KeyboardEvent) => this.keysDown.delete(e.code)

  constructor(container: HTMLElement, config: GameStartConfig) {
    this.config = config
    this.container = container
    this.renderer = new ThreeRenderer(container, 13, 11)
    this.setupInput()
    this.loadLevel(1)
    this.renderer.start((delta) => this.update(delta))
  }

  private setupInput() {
    window.addEventListener('keydown', this.handleKeyDown)
    window.addEventListener('keyup', this.handleKeyUp)
  }

  private isDown(code: string) { return this.keysDown.has(code) }

  private loadLevel(num: number) {
    this.levelConfig = this.levelManager.loadLevel(num)
    this.grid = this.levelConfig.mapGrid.map(row => [...row])
    this.bombManager = new BombManager((cells, owner) => this.handleExplosion(cells, owner))
    this.powerUpManager = new PowerUpManager()
    this.puMap.clear()
    this.renderer.clearDynamicEntities()
    this.players = []
    this.enemies = []
    this.gameOver = false

    // Limpiar entidades previas (excepto tiles que se reconstruyen)
    this.renderer.buildGrid(this.grid, COLS, ROWS)
    this.spawnPlayers()
    this.spawnEnemies()
    this.renderer.updatePlayerCamera(1, 1, 0, 1)
    this.renderer.initMinimap(this.container, COLS, ROWS)
    this.syncStore()
  }

  private spawnPlayers() {
    const spawns: GridPosition[] = [{ x: 1, y: 1 }, { x: COLS - 2, y: ROWS - 2 }]
    for (let i = 0; i < this.config.playerCount; i++) {
      const pos = spawns[i]!
      const state: PlayerState = {
        id: (i + 1) as 1 | 2, position: { ...pos }, lives: 1,
        maxBombs: 1, activeBombs: 0, bombRange: 2, speed: 2,
        isAlive: true,
      }
      const entityId = `player${i + 1}`
      this.renderer.addPlayer(entityId, pos.x, pos.y, i)
      this.players.push({
        state, entityId, keys: PLAYER_KEYS[i]!,
        moveTimer: 0, moveRepeatTimer: 0, lastDir: null, inputBasis: null, inputSignature: '', bombPressed: false,
      })
    }
  }

  private spawnEnemies() {
    const spawns: GridPosition[] = [{ x: COLS - 2, y: 1 }, { x: 1, y: ROWS - 2 }]
    for (let i = 0; i < Math.min(this.levelConfig.enemyCount, 2); i++) {
      const pos = spawns[i]!
      const state: EnemyState = {
        id: `enemy-${i}`, position: { ...pos },
        isAlive: true, difficulty: this.levelConfig.difficulty,
      }
      this.renderer.addEnemy(state.id, pos.x, pos.y)
      this.enemies.push({
        state,
        entityId: state.id,
        aiTimer: 0,
        lastBombPosition: null,
        bombRange: 2,
        escapePath: [],
      })
    }
  }

  private update(deltaMs: number) {
    if (this.gameOver) return
    this.updatePlayers(deltaMs)
    this.updateEnemies(deltaMs)
    this.bombManager.update(deltaMs, (x, y) => this.grid[y]?.[x] ?? 'WALL')
    this.powerUpManager.update(deltaMs, this.players.map(p => p.state))
    this.syncBombs()
    this.syncMinimap()
    this.syncStore()
    this.checkVictory()
  }

  private updatePlayers(deltaMs: number) {
    const FIRST_DELAY = 90
    const REPEAT_MS = 95

    for (const p of this.players) {
      if (!p.state.isAlive) continue

      // Input raw del teclado
      let inputX = 0, inputZ = 0
      if (this.isDown(p.keys.up))         inputZ = -1
      else if (this.isDown(p.keys.down))  inputZ =  1
      else if (this.isDown(p.keys.left))  inputX = -1
      else if (this.isDown(p.keys.right)) inputX =  1

      let dx = inputX, dy = inputZ
      if (p.state.id === 1 && (inputX !== 0 || inputZ !== 0)) {
        const signature = `${inputX},${inputZ}`
        if (p.inputSignature !== signature || !p.inputBasis) {
          const f = this.renderer.getFacing()
          p.inputBasis = { x: f.x, z: f.z }
          p.inputSignature = signature
        }

        const f = p.inputBasis
        const fwdX = f.x
        const fwdZ = f.z
        const rightX = -fwdZ
        const rightZ = fwdX

        const worldX = fwdX * (-inputZ) + rightX * inputX
        const worldZ = fwdZ * (-inputZ) + rightZ * inputX

        if (Math.abs(worldX) >= Math.abs(worldZ)) {
          dx = worldX > 0 ? 1 : -1
          dy = 0
        } else {
          dx = 0
          dy = worldZ > 0 ? 1 : -1
        }
      }

      const moving = dx !== 0 || dy !== 0
      const repeatInterval = Math.max(60, REPEAT_MS - (p.state.speed - 2) * 20)

      if (moving) {
        const dirChanged = !p.lastDir || p.lastDir.dx !== dx || p.lastDir.dy !== dy
        if (dirChanged) {
          if (p.state.id === 1) {
            // Permite girar/cambiar la camara aunque el tile de destino este bloqueado.
            this.renderer.updatePlayerCamera(p.state.position.x, p.state.position.y, dx, dy)
          }
          const moved = this.tryMove(p, dx, dy)
          if (moved) playFootstep()
          p.moveTimer = repeatInterval
          p.moveRepeatTimer = FIRST_DELAY
          p.lastDir = { dx, dy }
        } else {
          p.moveRepeatTimer -= deltaMs
          if (p.moveRepeatTimer <= 0) {
            p.moveTimer -= deltaMs
            if (p.moveTimer <= 0) {
              const moved = this.tryMove(p, dx, dy)
              if (moved) playFootstep()
              p.moveTimer = repeatInterval
            }
          }
        }
      } else {
        p.lastDir = null
        p.inputBasis = null
        p.inputSignature = ''
        p.moveTimer = 0
        p.moveRepeatTimer = 0
      }

      // Bomba
      if (this.isDown(p.keys.bomb) && !p.bombPressed) {
        this.placeBomb(p)
        p.bombPressed = true
      }
      if (!this.isDown(p.keys.bomb)) p.bombPressed = false

      // Power-up
      const key = `${p.state.position.x},${p.state.position.y}`
      if (this.puMap.has(key)) {
        this.powerUpManager.collect(p.state.position, p.state)
        this.renderer.removeEntity(`pu_${key}`)
        this.puMap.delete(key)
        this.updateTile(p.state.position.x, p.state.position.y, 'EMPTY')
      }
    }
  }

  private tryMove(p: PlayerLocal, dx: number, dy: number): boolean {
    const nx = p.state.position.x + dx
    const ny = p.state.position.y + dy
    const block = this.grid[ny]?.[nx]
    if (!block || block === 'WALL' || block === 'DESTRUCTIBLE') return false
    if (this.bombManager.getBombs().some(b => b.position.x === nx && b.position.y === ny)) return false
    p.state.position = { x: nx, y: ny }
    this.renderer.moveEntitySmooth(p.entityId, nx, ny, p.state.id === 1 ? 16 : 14)

    // Actualizar camara tercera persona solo para jugador 1
    if (p.state.id === 1) {
      this.renderer.updatePlayerCamera(nx, ny, dx, dy)
    }
    return true
  }

  private placeBomb(p: PlayerLocal) {
    const activeBombs = this.bombManager.getActiveBombsFor(`p${p.state.id}`)
    if (activeBombs >= p.state.maxBombs) return
    const bombId = this.bombManager.placeBombForced(`p${p.state.id}`, { ...p.state.position }, p.state.bombRange)
    p.state.activeBombs = this.bombManager.getActiveBombsFor(`p${p.state.id}`)
    if (!this.renderer.hasEntity(bombId)) {
      this.renderer.addBomb(bombId, p.state.position.x, p.state.position.y)
    }
    playBombPlace()
  }

  private updateEnemies(deltaMs: number) {
    const { aiDecisionIntervalMs } = this.levelManager.getDifficultyConfig(this.levelManager.getCurrentLevel())
    for (const e of this.enemies) {
      if (!e.state.isAlive) continue
      e.aiTimer -= deltaMs
      if (e.aiTimer > 0) continue
      e.aiTimer = aiDecisionIntervalMs

      const alivePlayers = this.players.filter(p => p.state.isAlive)
      if (!alivePlayers.length) continue

      const target = alivePlayers.reduce((best, p) => {
        const d = Math.abs(p.state.position.x - e.state.position.x) + Math.abs(p.state.position.y - e.state.position.y)
        const db = Math.abs(best.state.position.x - e.state.position.x) + Math.abs(best.state.position.y - e.state.position.y)
        return d < db ? p : best
      })

      const dirs = [{ dx: 0, dy: -1 }, { dx: 0, dy: 1 }, { dx: -1, dy: 0 }, { dx: 1, dy: 0 }]
      const safe = dirs.filter(({ dx, dy }) => {
        const nx = e.state.position.x + dx
        const ny = e.state.position.y + dy
        const b = this.grid[ny]?.[nx]
        return b === 'EMPTY' || b === 'POWERUP'
      })
      if (!safe.length) continue

      const hasActiveOwnBomb = this.bombManager.getActiveBombsFor(e.state.id) > 0
      if (hasActiveOwnBomb && e.lastBombPosition) {
        if (e.escapePath.length === 0) {
          e.escapePath = this.getEnemyEscapePlan(e.state.position, e.lastBombPosition, e.bombRange) ?? []
        }
        const escapeMove = e.escapePath.shift() ?? null
        if (escapeMove) {
          e.state.position.x += escapeMove.dx
          e.state.position.y += escapeMove.dy
          this.renderer.moveEntitySmooth(e.entityId, e.state.position.x, e.state.position.y, 8)
          continue
        }
      } else if (e.lastBombPosition) {
        e.lastBombPosition = null
        e.escapePath = []
      }

      const best = safe.reduce((b, d) => {
        const nx = e.state.position.x + d.dx, ny = e.state.position.y + d.dy
        const dist = Math.abs(nx - target.state.position.x) + Math.abs(ny - target.state.position.y)
        const bdist = Math.abs(e.state.position.x + b.dx - target.state.position.x) + Math.abs(e.state.position.y + b.dy - target.state.position.y)
        return dist < bdist ? d : b
      })

      e.state.position.x += best.dx
      e.state.position.y += best.dy
      this.renderer.moveEntitySmooth(e.entityId, e.state.position.x, e.state.position.y, 8)

      const escapePlan = this.getEnemyEscapePlan(e.state.position, e.state.position, e.bombRange)
      const shouldBombPlayer = alivePlayers.some((p) =>
        this.enemyShouldBombPlayer(e.state.position, p.state.position, !!escapePlan),
      )
      const shouldBombObstacle = this.enemyShouldBombObstacle(e.state.position, target.state.position, !!escapePlan)

      if ((shouldBombPlayer || shouldBombObstacle) && this.bombManager.getActiveBombsFor(e.state.id) < 1 && escapePlan) {
        const bombPosition = { ...e.state.position }
        this.bombManager.placeBombForced(e.state.id, bombPosition, e.bombRange)
        e.lastBombPosition = bombPosition
        e.escapePath = escapePlan.slice(1)
        const firstMove = escapePlan[0]!
        e.state.position.x += firstMove.dx
        e.state.position.y += firstMove.dy
        this.renderer.moveEntitySmooth(e.entityId, e.state.position.x, e.state.position.y, 10)
        e.aiTimer = aiDecisionIntervalMs * 0.75
        continue
      }

    }
  }

  private handleExplosion(cells: GridPosition[], _ownerId: string) {
    const expCells = cells.map(c => ({ x: c.x, z: c.y }))
    this.renderer.addExplosion(expCells)
    playExplosion()

    for (const cell of cells) {
      if (this.grid[cell.y]?.[cell.x] === 'DESTRUCTIBLE') {
        this.score += 50
        this.powerUpManager.spawnAt(cell, this.levelConfig.powerUpProbability)
        const spawned = this.powerUpManager.getPowerUps()
          .find(p => p.position.x === cell.x && p.position.y === cell.y)

        if (spawned) {
          const type = (spawned as { position: GridPosition; type: PowerUpType }).type
          const key = `${cell.x},${cell.y}`
          this.puMap.set(key, type)
          this.renderer.addPowerUp(`pu_${key}`, cell.x, cell.y, type)
          this.updateTile(cell.x, cell.y, 'POWERUP')
        } else {
          this.updateTile(cell.x, cell.y, 'EMPTY')
        }
      }

      // Daño a jugadores — verificar posición lógica Y posición visual (por si está en movimiento)
      for (const p of this.players) {
        if (!p.state.isAlive) continue
        if (this.isEntityHitByExplosion(cell, p.entityId, p.state.position)) {
          p.state.lives--
          if (p.state.lives <= 0) {
            p.state.isAlive = false
            this.renderer.killEntity(p.entityId)
          } else {
            this.renderer.flashEntity(p.entityId)
            playHit()
          }
        }
      }

      // Daño a enemigos
      for (const e of this.enemies) {
        if (!e.state.isAlive) continue
        if (this.isEntityHitByExplosion(cell, e.entityId, e.state.position)) {
          e.state.isAlive = false
          this.score += 100
          this.renderer.killEntity(e.entityId)
        }
      }
    }
  }

  private syncMinimap() {
    const entities: { id: string; x: number; z: number; type: 'player1' | 'player2' | 'enemy' | 'bomb' }[] = []

    for (const p of this.players) {
      if (!p.state.isAlive) continue
      entities.push({
        id: p.entityId,
        x: p.state.position.x,
        z: p.state.position.y,
        type: p.state.id === 1 ? 'player1' : 'player2',
      })
    }
    for (const e of this.enemies) {
      if (!e.state.isAlive) continue
      entities.push({ id: e.entityId, x: e.state.position.x, z: e.state.position.y, type: 'enemy' })
    }
    for (const b of this.bombManager.getBombs()) {
      entities.push({ id: b.id, x: b.position.x, z: b.position.y, type: 'bomb' })
    }

    this.renderer.updateMinimap(this.grid, entities)
  }

  private syncBombs() {
    const active = this.bombManager.getBombs()
    const activeIds = new Set(active.map(b => b.id))

    // Agregar visuales para bombas nuevas
    for (const b of active) {
      if (!this.renderer.hasEntity(b.id)) {
        this.renderer.addBomb(b.id, b.position.x, b.position.y)
      }
    }

    // Eliminar visuales de bombas que ya detonaron
    for (const id of this.renderer.getEntityIds()) {
      if (!id.startsWith('player') && !id.startsWith('enemy') && !id.startsWith('pu_') && !id.startsWith('exp_')) {
        if (!activeIds.has(id)) this.renderer.removeEntity(id)
      }
    }
  }

  private updateTile(x: number, z: number, type: BlockType) {
    if (this.grid[z]) this.grid[z]![x] = type
    this.renderer.updateTile(x, z, type)
  }

  private syncStore() {
    const store = useGameStore.getState()
    store.setScore(this.score)
    store.setLevel(this.levelManager.getCurrentLevel())
    store.setPlayers(this.players.map((p) => ({
      ...p.state,
      activeBombs: this.bombManager.getActiveBombsFor(`p${p.state.id}`),
    })))
  }

  private isEntityHitByExplosion(cell: GridPosition, entityId: string, logicalPos: GridPosition): boolean {
    if (logicalPos.x === cell.x && logicalPos.y === cell.y) return true

    const visualPos = this.renderer.getEntityVisualPos(entityId)
    if (!visualPos) return false

    return Math.abs(visualPos.x - cell.x) < 0.9 && Math.abs(visualPos.z - cell.y) < 0.9
  }

  private hasClearShot(from: GridPosition, to: GridPosition): boolean {
    if (from.x !== to.x && from.y !== to.y) return false

    if (from.x === to.x) {
      const step = from.y < to.y ? 1 : -1
      for (let y = from.y + step; y !== to.y; y += step) {
        const block = this.grid[y]?.[from.x]
        if (block === 'WALL' || block === 'DESTRUCTIBLE') return false
      }
      return true
    }

    const step = from.x < to.x ? 1 : -1
    for (let x = from.x + step; x !== to.x; x += step) {
      const block = this.grid[from.y]?.[x]
      if (block === 'WALL' || block === 'DESTRUCTIBLE') return false
    }
    return true
  }

  private enemyShouldBombPlayer(enemyPos: GridPosition, playerPos: GridPosition, canEscape: boolean): boolean {
    const sameRow = playerPos.y === enemyPos.y
    const sameCol = playerPos.x === enemyPos.x
    const dist = Math.abs(playerPos.x - enemyPos.x) + Math.abs(playerPos.y - enemyPos.y)

    if (dist <= 1) {
      return canEscape
    }

    return (sameRow || sameCol)
      && dist <= 4
      && this.hasClearShot(enemyPos, playerPos)
      && canEscape
  }

  private enemyShouldBombObstacle(enemyPos: GridPosition, targetPos: GridPosition, canEscape: boolean): boolean {
    if (!canEscape) return false
    const dx = Math.sign(targetPos.x - enemyPos.x)
    const dy = Math.sign(targetPos.y - enemyPos.y)
    const candidates = [
      { x: enemyPos.x + dx, y: enemyPos.y },
      { x: enemyPos.x, y: enemyPos.y + dy },
    ]

    return candidates.some((cell) => this.grid[cell.y]?.[cell.x] === 'DESTRUCTIBLE')
  }

  private getEnemyEscapePlan(
    start: GridPosition,
    bombOrigin: GridPosition,
    bombRange: number,
  ): Array<{ dx: number; dy: number }> | null {
    const hazard = this.getBlastCells(bombOrigin, bombRange)
    const hazardKey = new Set(hazard.map((cell) => `${cell.x},${cell.y}`))
    const visited = new Set<string>([`${start.x},${start.y}`])
    const queue: Array<{ pos: GridPosition; path: Array<{ dx: number; dy: number }>; depth: number }> = [
      { pos: start, path: [], depth: 0 },
    ]
    const directions = [
      { dx: 0, dy: -1 },
      { dx: 0, dy: 1 },
      { dx: -1, dy: 0 },
      { dx: 1, dy: 0 },
    ]

    while (queue.length > 0) {
      const current = queue.shift()!
      const key = `${current.pos.x},${current.pos.y}`
      if (!hazardKey.has(key) && current.path.length > 0) return current.path
      if (current.depth >= 4) continue

      for (const move of directions) {
        const nx = current.pos.x + move.dx
        const ny = current.pos.y + move.dy
        const nextKey = `${nx},${ny}`
        if (visited.has(nextKey)) continue
        if (!this.isWalkableForEnemy(nx, ny, start, bombOrigin)) continue

        visited.add(nextKey)
        queue.push({
          pos: { x: nx, y: ny },
          path: [...current.path, move],
          depth: current.depth + 1,
        })
      }
    }

    return null
  }

  private getBlastCells(origin: GridPosition, range: number): GridPosition[] {
    const cells: GridPosition[] = [{ ...origin }]
    const directions = [
      { dx: 0, dy: -1 },
      { dx: 0, dy: 1 },
      { dx: -1, dy: 0 },
      { dx: 1, dy: 0 },
    ]

    for (const { dx, dy } of directions) {
      for (let i = 1; i <= range; i++) {
        const x = origin.x + dx * i
        const y = origin.y + dy * i
        const block = this.grid[y]?.[x]
        if (!block || block === 'WALL') break
        cells.push({ x, y })
        if (block === 'DESTRUCTIBLE') break
      }
    }

    return cells
  }

  private isWalkableForEnemy(
    x: number,
    y: number,
    enemyStart: GridPosition,
    bombOrigin: GridPosition,
  ): boolean {
    const block = this.grid[y]?.[x]
    if (block !== 'EMPTY' && block !== 'POWERUP') return false

    return !this.bombManager.getBombs().some((b) => {
      if (b.position.x !== x || b.position.y !== y) return false
      return !(x === enemyStart.x && y === enemyStart.y) && !(x === bombOrigin.x && y === bombOrigin.y)
    })
  }

  private hasSafeAdjacentTile(position: GridPosition, bombOrigin: GridPosition): boolean {
    const directions = [
      { dx: 0, dy: -1 },
      { dx: 0, dy: 1 },
      { dx: -1, dy: 0 },
      { dx: 1, dy: 0 },
    ]

    return directions.some(({ dx, dy }) => {
      const nx = position.x + dx
      const ny = position.y + dy
      const block = this.grid[ny]?.[nx]
      if (block !== 'EMPTY' && block !== 'POWERUP') return false
      if (this.bombManager.getBombs().some((b) => b.position.x === nx && b.position.y === ny)) return false

      const sameColumnInRange = nx === bombOrigin.x && Math.abs(ny - bombOrigin.y) <= 2
      const sameRowInRange = ny === bombOrigin.y && Math.abs(nx - bombOrigin.x) <= 2
      return !sameColumnInRange && !sameRowInRange
    })
  }

  private checkVictory() {
    const allDead = this.enemies.every(e => !e.state.isAlive)
    const allPlayersDead = this.players.every(p => !p.state.isAlive)

    if (allPlayersDead && !this.gameOver) {
      this.gameOver = true
      setTimeout(() => this.endGame(false), 800)
    } else if (allDead && !this.gameOver) {
      const next = this.levelManager.nextLevel()
      if (next) {
        setTimeout(() => this.loadLevel(next.levelNumber), 1200)
      } else {
        this.gameOver = true
        setTimeout(() => this.endGame(true), 800)
      }
    }
  }

  private endGame(won: boolean) {
    const alias = this.config.aliases[0] ?? 'Jugador'
    submitScore({ alias, points: this.score, level: this.levelManager.getCurrentLevel() })
    window.dispatchEvent(new CustomEvent('game:end', {
      detail: { won, score: this.score, level: this.levelManager.getCurrentLevel(), alias },
    }))
  }

  destroy() {
    window.removeEventListener('keydown', this.handleKeyDown)
    window.removeEventListener('keyup', this.handleKeyUp)
    this.renderer.destroyMinimap()
    this.renderer.destroy()
  }
}
