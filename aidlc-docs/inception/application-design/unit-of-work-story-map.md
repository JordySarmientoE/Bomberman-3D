# Mapa de Funcionalidades por Unidad

> Nota: No se ejecutó la etapa de User Stories. Este mapa usa los Requisitos Funcionales como unidad de trazabilidad.

## unit-frontend

| Requisito | Componentes involucrados |
|---|---|
| RF-01: Modalidad de juego (1-2 jugadores + 2 IA) | GameManager, PlayerController, EnemyController |
| RF-02: Mecánicas básicas (movimiento, bombas, explosiones) | PlayerController, BombManager, MapManager |
| RF-03: Power-ups | PowerUpManager, PlayerController |
| RF-04: Niveles y progresión | LevelManager, MapManager, GameManager |
| RF-05: Enemigos con IA | EnemyController |
| RF-06: Envío de puntuación al backend | GameManager, ScoreApiClient |
| RF-07: Pantallas del juego | UIScreens (React), SceneManager |
| RF-08: Controles (teclado jugador 1 y 2) | InputService, PlayerController |
| RNF-01: Browser game | GameEngine (Phaser config), Vite build |
| RNF-02: 60 FPS | GameEngine, optimización de loop |
| RNF-05: Arte vectorial 2D + SCSS | UIScreens, HUDComponent, assets |

## unit-backend

| Requisito | Componentes involucrados |
|---|---|
| RF-06: Guardar puntuación | ScoreController, ScoreApplicationService, ScoreDomain, DynamoDbScoreRepository |
| RF-06: Ranking global (top 10) | ScoreController, ScoreApplicationService, DynamoDbScoreRepository |
| RNF-03: Arquitectura hexagonal | ScoreDomain, IScoreRepository, adaptadores |
| RNF-03: Serverless AWS CDK | CdkInfrastructureStack |
| RNF-04: Cobertura 80% Jest+Cucumber | Todos los componentes backend |
| RNF-06: Validación básica de entrada | ScoreController (class-validator) |
