# Componentes Frontend — unit-frontend

## Jerarquía de componentes React

```
App
├── MainMenuScreen
├── PlayerSetupScreen
├── GameWrapper
│   ├── PhaserCanvas        (div que monta el canvas de Phaser)
│   └── HUDOverlay
│       ├── PlayerHUD (x2)
│       └── LevelIndicator
├── GameOverScreen
└── RankingScreen
```

## Props y estado por componente

### App
- Estado: `currentScreen: 'menu' | 'setup' | 'game' | 'gameover' | 'ranking'`
- Estado: `gameConfig: GameStartConfig | null`
- Estado: `gameResult: GameResult | null`

### MainMenuScreen
```typescript
interface MainMenuScreenProps {
  onPlay: () => void
  onRanking: () => void
}
```

### PlayerSetupScreen
```typescript
interface PlayerSetupScreenProps {
  onStart: (config: GameStartConfig) => void
  onBack: () => void
}
// Estado interno: alias1, alias2, playerCount (1|2)
```

### HUDOverlay
```typescript
interface HUDOverlayProps {
  players: PlayerHUDData[]
  level: number
  score: number
}
interface PlayerHUDData {
  id: 1 | 2
  lives: number
  bombs: number
  hasShield: boolean
}
```

### GameOverScreen
```typescript
interface GameOverScreenProps {
  result: GameResult
  onRetry: () => void
  onMenu: () => void
}
```

### RankingScreen
```typescript
interface RankingScreenProps {
  onBack: () => void
}
// Carga ranking via ScoreApiClient al montar
```

## Flujos de interacción

1. Usuario abre app → MainMenuScreen
2. Click "Jugar" → PlayerSetupScreen (ingresa alias, elige 1 o 2 jugadores)
3. Click "Iniciar" → GameWrapper (Phaser inicia, HUD visible)
4. Partida termina → GameOverScreen (muestra resultado, opción de guardar puntuación)
5. Click "Ver Ranking" desde menú → RankingScreen (GET /scores/ranking)

## Integración Phaser ↔ React

- `GameOrchestrationService` usa un store Zustand compartido
- Phaser escribe en el store cada frame (score, lives, level)
- React lee el store para actualizar HUD sin re-renders costosos
- Las transiciones de pantalla se disparan via eventos del GameManager

## data-testid (automation)

| Elemento | data-testid |
|---|---|
| Botón Jugar | `main-menu-play-button` |
| Botón Ranking | `main-menu-ranking-button` |
| Input alias jugador 1 | `setup-alias-player1-input` |
| Input alias jugador 2 | `setup-alias-player2-input` |
| Botón Iniciar partida | `setup-start-button` |
| HUD vidas jugador 1 | `hud-lives-player1` |
| HUD puntuación | `hud-score` |
| Botón Reintentar | `gameover-retry-button` |
| Botón Menú principal | `gameover-menu-button` |
| Lista ranking | `ranking-list` |
