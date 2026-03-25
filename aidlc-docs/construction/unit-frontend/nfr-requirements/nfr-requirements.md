# Requisitos No Funcionales — unit-frontend

## Rendimiento
- 60 FPS estables en hardware de gama media (loop Phaser optimizado)
- Tiempo de carga inicial < 5 segundos (assets precargados en LoadingScene)
- Las llamadas al backend no bloquean el loop del juego (async, fire-and-forget para POST)

## Compatibilidad
- Chrome, Firefox, Edge (versiones actuales)
- Resolución mínima: 1024x768
- Sin soporte móvil requerido

## Calidad y Testing
- Cobertura Vitest mínima: 60%
- Tests unitarios para: BombManager, PowerUpManager, LevelManager, GameManager, ScoreApiClient
- Tests de componentes React con @testing-library/react

## Mantenibilidad
- TypeScript strict
- Separación clara: lógica de juego (Phaser) vs UI (React) vs comunicación (ScoreApiClient)
- Store Zustand para estado compartido Phaser ↔ React
