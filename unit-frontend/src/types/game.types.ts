export interface GridPosition { x: number; y: number }

export type BlockType = 'EMPTY' | 'WALL' | 'DESTRUCTIBLE' | 'POWERUP'
export type PowerUpType = 'BOMB_RANGE' | 'BOMB_COUNT' | 'SPEED' | 'SHIELD'
export type DifficultyLevel = 'EASY' | 'MEDIUM' | 'HARD'
export type GamePhase = 'MENU' | 'PLAYING' | 'PAUSED' | 'GAME_OVER' | 'VICTORY'

export interface PlayerState {
  id: 1 | 2
  position: GridPosition
  lives: number
  maxBombs: number
  activeBombs: number
  bombRange: number
  speed: number
  hasShield: boolean
  shieldRemainingMs: number
  isAlive: boolean
}

export interface EnemyState {
  id: string
  position: GridPosition
  isAlive: boolean
  difficulty: DifficultyLevel
}

export interface BombState {
  id: string
  owner: string
  position: GridPosition
  range: number
  fuseRemainingMs: number
}

export interface LevelConfig {
  levelNumber: number
  mapGrid: BlockType[][]
  enemyCount: number
  difficulty: DifficultyLevel
  powerUpProbability: number
}

export interface GameResult {
  won: boolean
  score: number
  level: number
  alias: string
}

export interface GameStartConfig {
  playerCount: 1 | 2
  aliases: [string] | [string, string]
}

export interface RankingEntry {
  position: number
  alias: string
  points: number
  level: number
  timestamp: string
}
