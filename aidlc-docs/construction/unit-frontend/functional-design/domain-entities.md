# Entidades de Dominio — unit-frontend

## GridPosition
```typescript
interface GridPosition { x: number; y: number }
```

## PlayerState
```typescript
interface PlayerState {
  id: 1 | 2
  position: GridPosition
  lives: number           // 3 por defecto
  maxBombs: number        // 1 por defecto, aumenta con power-up
  activeBombs: number
  bombRange: number       // 1 por defecto, aumenta con power-up
  speed: number           // tiles/segundo, aumenta con power-up
  hasShield: boolean
  shieldRemainingMs: number
  isAlive: boolean
}
```

## EnemyState
```typescript
interface EnemyState {
  id: string
  position: GridPosition
  isAlive: boolean
  difficulty: DifficultyLevel
}
```

## BombState
```typescript
interface BombState {
  id: string
  owner: string           // playerId o enemyId
  position: GridPosition
  range: number
  fuseRemainingMs: number
}
```

## PowerUpType
```typescript
type PowerUpType = 'BOMB_RANGE' | 'BOMB_COUNT' | 'SPEED' | 'SHIELD'
```

## BlockType
```typescript
type BlockType = 'EMPTY' | 'WALL' | 'DESTRUCTIBLE' | 'POWERUP'
```

## GameState
```typescript
type GamePhase = 'MENU' | 'PLAYING' | 'PAUSED' | 'GAME_OVER' | 'VICTORY'

interface GameState {
  phase: GamePhase
  score: number
  level: number
  players: PlayerState[]
  enemies: EnemyState[]
}
```

## LevelConfig
```typescript
interface LevelConfig {
  levelNumber: number
  mapGrid: BlockType[][]    // filas x columnas
  enemyCount: number
  difficulty: DifficultyLevel
  powerUpProbability: number  // 0-1
}

type DifficultyLevel = 'EASY' | 'MEDIUM' | 'HARD'
```

## GameResult
```typescript
interface GameResult {
  won: boolean
  score: number
  level: number
  alias: string
}
```
