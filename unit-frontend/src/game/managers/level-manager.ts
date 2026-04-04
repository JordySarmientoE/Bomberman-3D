import { LevelConfig, DifficultyLevel, BlockType } from '../../types/game.types'

type LevelBlueprint = Omit<LevelConfig, 'mapGrid'>

const LEVELS: LevelBlueprint[] = [
  {
    levelNumber: 1,
    enemyCount: 2,
    difficulty: 'EASY',
    powerUpProbability: 0.3,
  },
  {
    levelNumber: 2,
    enemyCount: 3,
    difficulty: 'MEDIUM',
    powerUpProbability: 0.25,
  },
  {
    levelNumber: 3,
    enemyCount: 4,
    difficulty: 'HARD',
    powerUpProbability: 0.2,
  },
]

function generateGrid(cols: number, rows: number, destructibleRatio: number): BlockType[][] {
  const grid: BlockType[][] = []
  for (let y = 0; y < rows; y++) {
    grid[y] = []
    for (let x = 0; x < cols; x++) {
      if (x === 0 || y === 0 || x === cols - 1 || y === rows - 1) {
        grid[y][x] = 'WALL'
      } else if (x % 2 === 0 && y % 2 === 0) {
        grid[y][x] = 'WALL'
      } else if (Math.random() < destructibleRatio) {
        grid[y][x] = 'DESTRUCTIBLE'
      } else {
        grid[y][x] = 'EMPTY'
      }
    }
  }

  // Zonas de spawn libres: 2 celdas en L alrededor de cada esquina
  // Jugador 1: esquina superior izquierda (1,1)
  clearSpawn(grid, 1, 1)
  // Jugador 2 / enemigo: esquina inferior derecha (cols-2, rows-2)
  clearSpawn(grid, cols - 2, rows - 2)
  // Enemigo 1: esquina superior derecha (cols-2, 1)
  clearSpawn(grid, cols - 2, 1)
  // Enemigo 2: esquina inferior izquierda (1, rows-2)
  clearSpawn(grid, 1, rows - 2)
  seedBreakableTargets(grid, cols, rows)

  return grid
}

function clearSpawn(grid: BlockType[][], sx: number, sy: number) {
  // Celda central y 2 celdas adyacentes libres (en L)
  const cells = [
    { x: sx, y: sy },
    { x: sx + (sx === 1 ? 1 : -1), y: sy },
    { x: sx, y: sy + (sy === 1 ? 1 : -1) },
  ]
  for (const { x, y } of cells) {
    if (grid[y]?.[x] !== undefined && grid[y]![x] !== 'WALL') {
      grid[y]![x] = 'EMPTY'
    }
  }
}

function seedBreakableTargets(grid: BlockType[][], cols: number, rows: number) {
  const targets = [
    { x: 3, y: 1 },
    { x: 1, y: 3 },
    { x: cols - 4, y: 1 },
    { x: cols - 2, y: 3 },
    { x: 1, y: rows - 4 },
    { x: 3, y: rows - 2 },
    { x: cols - 4, y: rows - 2 },
    { x: cols - 2, y: rows - 4 },
  ]

  for (const { x, y } of targets) {
    if (grid[y]?.[x] === 'EMPTY') {
      grid[y]![x] = 'DESTRUCTIBLE'
    }
  }
}

export class LevelManager {
  private currentLevel = 0

  getCurrentLevel(): number {
    return this.currentLevel + 1
  }

  loadLevel(levelNumber: number): LevelConfig {
    const idx = levelNumber - 1
    const blueprint = LEVELS[idx]
    if (!blueprint) throw new Error(`Nivel ${levelNumber} no existe`)
    this.currentLevel = idx
    return {
      ...blueprint,
      mapGrid: generateGrid(19, 15, this.getDestructibleRatio(blueprint.levelNumber)),
    }
  }

  nextLevel(): LevelConfig | null {
    const next = this.currentLevel + 1
    const blueprint = LEVELS[next]
    if (!blueprint) return null
    return {
      ...blueprint,
      mapGrid: generateGrid(19, 15, this.getDestructibleRatio(blueprint.levelNumber)),
    }
  }

  getDifficultyConfig(level: number): { aiDecisionIntervalMs: number } {
    const difficulty: DifficultyLevel = LEVELS[level - 1]?.difficulty ?? 'EASY'
    const intervals: Record<DifficultyLevel, number> = { EASY: 800, MEDIUM: 500, HARD: 300 }
    return { aiDecisionIntervalMs: intervals[difficulty] }
  }

  getTotalLevels(): number {
    return LEVELS.length
  }

  private getDestructibleRatio(levelNumber: number): number {
    const ratios: Record<number, number> = { 1: 0.3, 2: 0.35, 3: 0.4 }
    return ratios[levelNumber] ?? 0.3
  }
}
