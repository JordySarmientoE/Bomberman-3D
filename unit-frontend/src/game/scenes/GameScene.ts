import Phaser from 'phaser'
import { BombManager } from '../managers/bomb-manager'
import { LevelManager } from '../managers/level-manager'
import { PowerUpManager } from '../managers/powerup-manager'
import { useGameStore } from '../../store/game.store'
import { submitScore } from '../../services/score-api.client'
import {
  BlockType, GridPosition, PlayerState, EnemyState,
  LevelConfig, GameStartConfig, PowerUpType,
} from '../../types/game.types'

const TILE = 48
const COLS = 13
const ROWS = 11

const POWERUP_TEXTURE: Record<PowerUpType, string> = {
  BOMB_RANGE: 'pu_range',
  BOMB_COUNT: 'pu_count',
  SPEED: 'pu_speed',
  SHIELD: 'pu_shield',
}

interface PlayerLocal {
  state: PlayerState
  sprite: Phaser.GameObjects.Image
  moveTimer: number       // tiempo hasta próximo movimiento permitido
  moveRepeatTimer: number // tiempo hasta activar repeat (primer delay más largo)
  lastDir: { dx: number; dy: number } | null
  bombJustPressed: boolean
  keys: {
    up: Phaser.Input.Keyboard.Key
    down: Phaser.Input.Keyboard.Key
    left: Phaser.Input.Keyboard.Key
    right: Phaser.Input.Keyboard.Key
    bomb: Phaser.Input.Keyboard.Key
  }
}

interface EnemyLocal {
  state: EnemyState
  sprite: Phaser.GameObjects.Image
  aiTimer: number
}

interface ExplosionVfx {
  images: Phaser.GameObjects.Image[]
  ttl: number
}

export class GameScene extends Phaser.Scene {
  private config!: GameStartConfig
  private levelManager!: LevelManager
  private bombManager!: BombManager
  private powerUpManager!: PowerUpManager
  private levelConfig!: LevelConfig
  private grid: BlockType[][] = []
  private tileSprites: Phaser.GameObjects.Image[][] = []
  private puSprites: Map<string, Phaser.GameObjects.Image> = new Map()
  private players: PlayerLocal[] = []
  private enemies: EnemyLocal[] = []
  private bombSprites: Map<string, Phaser.GameObjects.Image> = new Map()
  private explosions: ExplosionVfx[] = []
  private score = 0
  private gameOver = false

  constructor() { super({ key: 'GameScene' }) }

  init(data: GameStartConfig) {
    // La config puede venir directa (data) o via registry (cuando PreloadScene la pasa)
    this.config = (data && data.aliases) ? data : this.game.registry.get('gameConfig') as GameStartConfig
  }

  create() {
    this.levelManager = new LevelManager()
    this.powerUpManager = new PowerUpManager()
    this.bombManager = new BombManager((cells, _owner) => this.handleExplosion(cells))
    this.loadLevel(1)
  }

  private loadLevel(num: number) {
    this.levelConfig = this.levelManager.loadLevel(num)
    this.grid = this.levelConfig.mapGrid.map(row => [...row])
    this.clearScene()
    this.drawGrid()
    this.spawnPlayers()
    this.spawnEnemies()
    this.syncStore()
  }

  private clearScene() {
    this.tileSprites.forEach(row => row.forEach(s => s.destroy()))
    this.tileSprites = []
    this.puSprites.forEach(s => s.destroy())
    this.puSprites.clear()
    this.players.forEach(p => p.sprite.destroy())
    this.players = []
    this.enemies.forEach(e => e.sprite.destroy())
    this.enemies = []
    this.bombSprites.forEach(s => s.destroy())
    this.bombSprites.clear()
    this.explosions.forEach(e => e.images.forEach(i => i.destroy()))
    this.explosions = []
  }

  private px(x: number) { return x * TILE + TILE / 2 }
  private py(y: number) { return y * TILE + TILE / 2 }

  private drawGrid() {
    for (let y = 0; y < ROWS; y++) {
      this.tileSprites[y] = []
      for (let x = 0; x < COLS; x++) {
        const block = this.grid[y]![x]!
        const tex = block === 'WALL' ? 'wall' : block === 'DESTRUCTIBLE' ? 'destructible' : 'floor'
        const img = this.add.image(this.px(x), this.py(y), tex).setDepth(0)
        this.tileSprites[y]![x] = img
      }
    }
  }

  private spawnPlayers() {
    const spawns: GridPosition[] = [{ x: 1, y: 1 }, { x: COLS - 2, y: ROWS - 2 }]
    for (let i = 0; i < this.config.playerCount; i++) {
      const pos = spawns[i]!
      const state: PlayerState = {
        id: (i + 1) as 1 | 2, position: { ...pos }, lives: 3,
        maxBombs: 1, activeBombs: 0, bombRange: 2, speed: 2,
        hasShield: false, shieldRemainingMs: 0, isAlive: true,
      }
      const tex = i === 0 ? 'player1' : 'player2'
      const sprite = this.add.image(this.px(pos.x), this.py(pos.y), tex).setDepth(2)
      this.players.push({ state, sprite, moveTimer: 0, moveRepeatTimer: 0, lastDir: null, bombJustPressed: false, keys: this.getKeys(i) })
    }
  }

  private getKeys(playerIndex: number) {
    const kb = this.input.keyboard!
    if (playerIndex === 0) {
      return {
        up: kb.addKey(Phaser.Input.Keyboard.KeyCodes.W),
        down: kb.addKey(Phaser.Input.Keyboard.KeyCodes.S),
        left: kb.addKey(Phaser.Input.Keyboard.KeyCodes.A),
        right: kb.addKey(Phaser.Input.Keyboard.KeyCodes.D),
        bomb: kb.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE),
      }
    }
    return {
      up: kb.addKey(Phaser.Input.Keyboard.KeyCodes.UP),
      down: kb.addKey(Phaser.Input.Keyboard.KeyCodes.DOWN),
      left: kb.addKey(Phaser.Input.Keyboard.KeyCodes.LEFT),
      right: kb.addKey(Phaser.Input.Keyboard.KeyCodes.RIGHT),
      bomb: kb.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER),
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
      const sprite = this.add.image(this.px(pos.x), this.py(pos.y), 'enemy').setDepth(2)
      this.enemies.push({ state, sprite, aiTimer: 0 })
    }
  }

  update(_time: number, delta: number) {
    if (this.gameOver) return
    this.updatePlayers(delta)
    this.updateEnemies(delta)
    this.bombManager.update(delta, (x, y) => this.grid[y]?.[x] ?? 'WALL')
    this.powerUpManager.update(delta, this.players.map(p => p.state))
    this.updateExplosions(delta)
    this.syncBombVisuals()
    this.syncStore()
    this.checkVictory()
  }

  private updatePlayers(delta: number) {
    // Intervalo entre pasos: primer paso inmediato, repeat cada REPEAT_MS ms
    const FIRST_DELAY = 120  // ms antes de activar repeat al mantener
    const REPEAT_MS   = 110  // ms entre pasos en repeat (ajusta con speed)

    for (const p of this.players) {
      if (!p.state.isAlive) continue

      // Detectar dirección activa (prioridad: última tecla presionada)
      let dx = 0, dy = 0
      if (p.keys.up.isDown)         { dx = 0;  dy = -1 }
      else if (p.keys.down.isDown)  { dx = 0;  dy =  1 }
      else if (p.keys.left.isDown)  { dx = -1; dy =  0 }
      else if (p.keys.right.isDown) { dx =  1; dy =  0 }

      const moving = dx !== 0 || dy !== 0
      const repeatInterval = Math.max(60, REPEAT_MS - (p.state.speed - 2) * 20)

      if (moving) {
        const dirChanged = !p.lastDir || p.lastDir.dx !== dx || p.lastDir.dy !== dy

        if (dirChanged) {
          // Tecla nueva: mover inmediatamente, resetear timers
          this.tryMove(p, dx, dy)
          p.moveTimer = repeatInterval
          p.moveRepeatTimer = FIRST_DELAY
          p.lastDir = { dx, dy }
        } else {
          // Misma tecla mantenida
          p.moveRepeatTimer -= delta
          if (p.moveRepeatTimer <= 0) {
            p.moveTimer -= delta
            if (p.moveTimer <= 0) {
              this.tryMove(p, dx, dy)
              p.moveTimer = repeatInterval
            }
          }
        }
      } else {
        // Sin tecla: resetear
        p.lastDir = null
        p.moveTimer = 0
        p.moveRepeatTimer = 0
      }

      // Bomba: solo en el frame de press (no repeat)
      if (p.keys.bomb.isDown && !p.bombJustPressed) {
        this.placeBomb(p)
        p.bombJustPressed = true
      }
      if (!p.keys.bomb.isDown) p.bombJustPressed = false

      // Recoger power-up
      const pu = this.powerUpManager.collect(p.state.position, p.state)
      if (pu) {
        const key = `${p.state.position.x},${p.state.position.y}`
        this.puSprites.get(key)?.destroy()
        this.puSprites.delete(key)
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
    // Movimiento instantáneo — sin tween para eliminar input lag
    p.sprite.setPosition(this.px(nx), this.py(ny))
    return true
  }

  private placeBomb(p: PlayerLocal) {
    const active = this.bombManager.getActiveBombsFor(`p${p.state.id}`)
    if (active >= p.state.maxBombs) return
    this.bombManager.placeBombForced(`p${p.state.id}`, { ...p.state.position }, p.state.bombRange)
  }

  private updateEnemies(delta: number) {
    const { aiDecisionIntervalMs } = this.levelManager.getDifficultyConfig(this.levelManager.getCurrentLevel())
    for (const e of this.enemies) {
      if (!e.state.isAlive) continue
      e.aiTimer -= delta
      if (e.aiTimer > 0) continue
      e.aiTimer = aiDecisionIntervalMs

      const alivePlayers = this.players.filter(p => p.state.isAlive)
      if (alivePlayers.length === 0) continue

      const target = alivePlayers.reduce((closest, p) => {
        const d = Math.abs(p.state.position.x - e.state.position.x) + Math.abs(p.state.position.y - e.state.position.y)
        const dc = Math.abs(closest.state.position.x - e.state.position.x) + Math.abs(closest.state.position.y - e.state.position.y)
        return d < dc ? p : closest
      })

      const dirs = [{ dx: 0, dy: -1 }, { dx: 0, dy: 1 }, { dx: -1, dy: 0 }, { dx: 1, dy: 0 }]
      const safe = dirs.filter(({ dx, dy }) => {
        const nx = e.state.position.x + dx
        const ny = e.state.position.y + dy
        const block = this.grid[ny]?.[nx]
        return block === 'EMPTY' || block === 'POWERUP'
      })
      if (safe.length === 0) continue

      const best = safe.reduce((b, d) => {
        const nx = e.state.position.x + d.dx
        const ny = e.state.position.y + d.dy
        const dist = Math.abs(nx - target.state.position.x) + Math.abs(ny - target.state.position.y)
        const bdist = Math.abs(e.state.position.x + b.dx - target.state.position.x) + Math.abs(e.state.position.y + b.dy - target.state.position.y)
        return dist < bdist ? d : b
      })

      e.state.position.x += best.dx
      e.state.position.y += best.dy
      this.tweens.add({ targets: e.sprite, x: this.px(e.state.position.x), y: this.py(e.state.position.y), duration: 120, ease: 'Linear' })

      for (const p of alivePlayers) {
        const sameRow = p.state.position.y === e.state.position.y
        const sameCol = p.state.position.x === e.state.position.x
        const dist = Math.abs(p.state.position.x - e.state.position.x) + Math.abs(p.state.position.y - e.state.position.y)
        if ((sameRow || sameCol) && dist <= 3) {
          this.bombManager.placeBombForced(e.state.id, { ...e.state.position }, 2)
          break
        }
      }
    }
  }

  private handleExplosion(cells: GridPosition[]) {
    const images: Phaser.GameObjects.Image[] = []

    for (const cell of cells) {
      // Destruir bloques
      if (this.grid[cell.y]?.[cell.x] === 'DESTRUCTIBLE') {
        this.score += 50
        this.powerUpManager.spawnAt(cell, this.levelConfig.powerUpProbability)
        const spawned = this.powerUpManager.getPowerUps().find(p => p.position.x === cell.x && p.position.y === cell.y)
        if (spawned) {
          this.updateTile(cell.x, cell.y, 'POWERUP')
          const tex = POWERUP_TEXTURE[(spawned as { position: GridPosition; type: PowerUpType }).type]
          const key = `${cell.x},${cell.y}`
          const img = this.add.image(this.px(cell.x), this.py(cell.y), tex).setDepth(1)
          this.puSprites.set(key, img)
        } else {
          this.updateTile(cell.x, cell.y, 'EMPTY')
        }
      }

      // Eliminar jugadores
      for (const p of this.players) {
        if (!p.state.isAlive || p.state.hasShield) continue
        if (p.state.position.x === cell.x && p.state.position.y === cell.y) {
          p.state.lives--
          if (p.state.lives <= 0) {
            p.state.isAlive = false
            this.tweens.add({ targets: p.sprite, alpha: 0, scaleX: 2, scaleY: 2, duration: 400, onComplete: () => p.sprite.setVisible(false) })
          } else {
            // Parpadeo de daño
            this.tweens.add({ targets: p.sprite, alpha: 0, duration: 100, yoyo: true, repeat: 3 })
          }
        }
      }

      // Eliminar enemigos
      for (const e of this.enemies) {
        if (!e.state.isAlive) continue
        if (e.state.position.x === cell.x && e.state.position.y === cell.y) {
          e.state.isAlive = false
          this.score += 100
          this.tweens.add({ targets: e.sprite, alpha: 0, scaleX: 2, scaleY: 2, duration: 400, onComplete: () => e.sprite.setVisible(false) })
        }
      }

      // VFX explosión con sprites
      const img = this.add.image(this.px(cell.x), this.py(cell.y), 'explosion_center').setDepth(4).setAlpha(0.9)
      images.push(img)
    }

    this.explosions.push({ images, ttl: 350 })

    // Shake de cámara
    this.cameras.main.shake(150, 0.008)
  }

  private updateExplosions(delta: number) {
    this.explosions = this.explosions.filter(e => {
      e.ttl -= delta
      const alpha = Math.max(0, e.ttl / 350)
      e.images.forEach(i => i.setAlpha(alpha))
      if (e.ttl <= 0) { e.images.forEach(i => i.destroy()); return false }
      return true
    })
  }

  private updateTile(x: number, y: number, type: BlockType) {
    if (!this.grid[y]) return
    this.grid[y]![x] = type
    const tex = type === 'WALL' ? 'wall' : type === 'DESTRUCTIBLE' ? 'destructible' : 'floor'
    this.tileSprites[y]?.[x]?.setTexture(tex)
  }

  private syncBombVisuals() {
    const activeBombs = this.bombManager.getBombs()
    const activeIds = new Set(activeBombs.map(b => b.id))

    for (const [id, sprite] of this.bombSprites) {
      if (!activeIds.has(id)) { sprite.destroy(); this.bombSprites.delete(id) }
    }

    for (const bomb of activeBombs) {
      if (!this.bombSprites.has(bomb.id)) {
        const img = this.add.image(this.px(bomb.position.x), this.py(bomb.position.y), 'bomb').setDepth(3)
        // Pulso de la bomba
        this.tweens.add({ targets: img, scaleX: 1.15, scaleY: 1.15, duration: 300, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' })
        this.bombSprites.set(bomb.id, img)
      }
    }
  }

  private syncStore() {
    const store = useGameStore.getState()
    store.setScore(this.score)
    store.setLevel(this.levelManager.getCurrentLevel())
    store.setPlayers(this.players.map(p => ({ ...p.state })))
  }

  private checkVictory() {
    const allEnemiesDead = this.enemies.every(e => !e.state.isAlive)
    const allPlayersDead = this.players.every(p => !p.state.isAlive)

    if (allPlayersDead && !this.gameOver) {
      this.gameOver = true
      this.time.delayedCall(600, () => this.endGame(false))
      return
    }

    if (allEnemiesDead && !this.gameOver) {
      const next = this.levelManager.nextLevel()
      if (next) {
        this.gameOver = false
        this.time.delayedCall(1000, () => this.loadLevel(next.levelNumber))
      } else {
        this.gameOver = true
        this.time.delayedCall(600, () => this.endGame(true))
      }
    }
  }

  private endGame(won: boolean) {
    const alias = this.config.aliases[0] ?? 'Jugador'
    const level = this.levelManager.getCurrentLevel()
    submitScore({ alias, points: this.score, level })
    window.dispatchEvent(new CustomEvent('game:end', {
      detail: { won, score: this.score, level, alias },
    }))
  }
}
