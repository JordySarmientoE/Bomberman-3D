# Métodos de Componentes — Juego tipo Bomberman

> Nota: Las firmas aquí son de alto nivel. Las reglas de negocio detalladas se definen en Functional Design (fase CONSTRUCTION).

---

## UNIDAD: unit-frontend

### GameEngine
```typescript
initialize(config: GameConfig): void
destroy(): void
on(event: GameEvent, handler: () => void): void
```

### SceneManager
```typescript
startScene(sceneKey: SceneKey, data?: SceneData): void
stopScene(sceneKey: SceneKey): void
transitionTo(sceneKey: SceneKey, data?: SceneData): void
```

### MapManager
```typescript
loadLevel(levelConfig: LevelConfig): void
isCellWalkable(x: number, y: number): boolean
destroyBlock(x: number, y: number): PowerUpType | null
getBlockAt(x: number, y: number): BlockType
reset(): void
```

### PlayerController
```typescript
initialize(playerId: PlayerId, startPosition: GridPosition, config: PlayerConfig): void
update(delta: number): void
placeBomb(): boolean
applyPowerUp(type: PowerUpType): void
takeDamage(): void
isAlive(): boolean
getState(): PlayerState
```

### EnemyController
```typescript
initialize(enemyId: EnemyId, startPosition: GridPosition, difficulty: DifficultyLevel): void
update(delta: number): void
setTarget(players: PlayerState[]): void
isAlive(): boolean
getState(): EnemyState
```

### BombManager
```typescript
placeBomb(owner: EntityId, position: GridPosition, range: number): BombId
update(delta: number): void
getExplosionCells(bombId: BombId): GridPosition[]
getActiveBombsFor(owner: EntityId): number
```

### PowerUpManager
```typescript
spawnAt(position: GridPosition, level: number): void
collect(position: GridPosition, playerId: PlayerId): PowerUpType | null
update(delta: number): void
getActivePowerUps(): PowerUpState[]
```

### LevelManager
```typescript
loadLevel(levelNumber: number): LevelConfig
getCurrentLevel(): number
isLevelComplete(enemies: EnemyState[]): boolean
nextLevel(): LevelConfig | null
getDifficultyConfig(level: number): DifficultyConfig
```

### GameManager
```typescript
startGame(players: number, alias: string[]): void
pauseGame(): void
resumeGame(): void
endGame(reason: GameEndReason): GameResult
getScore(): number
addScore(points: number): void
getState(): GameState
```

### HUDComponent (React)
```typescript
// Props
interface HUDProps {
  players: PlayerHUDData[]
  level: number
  score: number
}
```

### UIScreens (React)
```typescript
// MainMenuScreen — sin props
// PlayerSetupScreen
interface PlayerSetupProps {
  onStart: (config: GameStartConfig) => void
}
// GameOverScreen
interface GameOverProps {
  result: GameResult
  onRetry: () => void
  onMenu: () => void
}
// RankingScreen
interface RankingProps {
  entries: RankingEntry[]
  onBack: () => void
}
```

### ScoreApiClient
```typescript
submitScore(payload: SubmitScoreRequest): Promise<void>
getRanking(): Promise<RankingEntry[]>
```

---

## UNIDAD: unit-backend

### ScoreController
```typescript
// POST /scores
submitScore(@Body() dto: SubmitScoreDto): Promise<void>
// GET /scores/ranking
getRanking(@Query('limit') limit?: number): Promise<RankingEntry[]>
```

### ScoreApplicationService
```typescript
saveScore(command: SaveScoreCommand): Promise<void>
getRanking(query: GetRankingQuery): Promise<RankingEntry[]>
```

### ScoreDomain
```typescript
// Score entity
create(alias: string, points: number, level: number, timestamp: Date): Score
validate(): void
toRecord(): ScoreRecord
```

### ScoreRepository (Puerto)
```typescript
// Interface (puerto)
interface IScoreRepository {
  save(score: Score): Promise<void>
  findTopN(limit: number): Promise<Score[]>
}
```

### CdkInfrastructureStack
```typescript
// CDK Stack — no métodos de negocio, solo construcción de recursos
constructor(scope: Construct, id: string, props: StackProps)
```
