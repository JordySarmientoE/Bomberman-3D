# Dependencias entre Componentes — Juego tipo Bomberman

## UNIDAD: unit-frontend

### Matriz de Dependencias

| Componente | Depende de | Es usado por |
|---|---|---|
| GameEngine | — | SceneManager |
| SceneManager | GameEngine | GameManager, UIScreens |
| MapManager | — | GameManager, BombManager, EnemyController |
| PlayerController | InputService, BombManager, PowerUpManager | GameManager |
| EnemyController | MapManager, BombManager | GameManager |
| BombManager | MapManager | PlayerController, EnemyController, GameManager |
| PowerUpManager | MapManager | PlayerController, GameManager |
| LevelManager | — | GameManager |
| GameManager | MapManager, PlayerController, EnemyController, BombManager, PowerUpManager, LevelManager, ScoreApiClient | GameOrchestrationService, SceneManager |
| GameOrchestrationService | GameManager | HUDComponent, UIScreens |
| HUDComponent (React) | GameOrchestrationService | — |
| UIScreens (React) | GameOrchestrationService, ScoreApiClient | SceneManager |
| ScoreApiClient | — | GameManager, UIScreens |
| InputService | — | PlayerController |
| AudioService | — | BombManager, PowerUpManager, GameManager |
| AssetLoaderService | — | GameEngine (precarga) |

---

### Flujo de datos principal (partida)

```
InputService
    |
    v
PlayerController -----> BombManager <----- EnemyController
        |                   |                    |
        |                   v                    |
        +-----------> MapManager <---------------+
                            |
                            v
                      PowerUpManager
                            |
                            v
                       GameManager
                       /         \
          LevelManager            ScoreApiClient
                                        |
                                        v
                                   unit-backend
```

---

### Flujo UI (React <-> Phaser)

```
GameManager
    |
    v
GameOrchestrationService (puente Phaser <-> React)
    |              |
    v              v
HUDComponent   UIScreens
               (RankingScreen --> ScoreApiClient --> unit-backend)
```

---

## UNIDAD: unit-backend

### Matriz de Dependencias (Hexagonal)

```
[Adaptador entrada]          [Capa aplicación]      [Puerto salida]    [Adaptador salida]
ScoreController  -------->  ScoreApplicationService  --> IScoreRepository --> DynamoDbScoreRepository
                                    |
                               ScoreDomain
```

| Componente | Depende de | Es usado por |
|---|---|---|
| ScoreController | ScoreApplicationService | API Gateway (Lambda handler) |
| ScoreApplicationService | IScoreRepository, ScoreDomain | ScoreController |
| ScoreDomain | — | ScoreApplicationService |
| IScoreRepository (puerto) | — | ScoreApplicationService |
| DynamoDbScoreRepository | AWS SDK v3 DynamoDB | IScoreRepository (implementa) |
| CdkInfrastructureStack | — | Despliegue (cdk deploy) |

---

### Regla de dependencias (hexagonal)

```
infrastructure --> application --> domain
     ^                                ^
     |                                |
  (adaptadores)                  (entidades puras)
```

- `domain` no importa nada externo
- `application` solo importa `domain` y puertos (interfaces)
- `infrastructure` implementa los puertos y conoce frameworks (NestJS, AWS SDK)
