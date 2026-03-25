# Diseño de Aplicación — Juego tipo Bomberman

## Resumen

El sistema se divide en dos unidades independientes con responsabilidades bien delimitadas:

| Unidad | Tecnología principal | Responsabilidad |
|---|---|---|
| **unit-frontend** | Phaser.js + React + Vite + SCSS | Motor de juego, UI, lógica de partida, IA |
| **unit-backend** | NestJS + AWS CDK + DynamoDB | API de puntuaciones y ranking (serverless) |

---

## Arquitectura General

```
+--------------------------------------------------+
|                  NAVEGADOR WEB                   |
|                                                  |
|  +--------------------+  +--------------------+ |
|  |   React (UI)       |  |   Phaser.js        | |
|  |                    |  |   (Game Engine)    | |
|  |  UIScreens         |  |                    | |
|  |  HUDComponent      |<-|  GameManager       | |
|  |  RankingScreen     |  |  MapManager        | |
|  +--------+-----------+  |  PlayerController  | |
|           |              |  EnemyController   | |
|           |              |  BombManager       | |
|           |              |  PowerUpManager    | |
|           |              |  LevelManager      | |
|           |              +--------------------+ |
|           |                                     |
|           | HTTP (fetch)                        |
+-----------|-------------------------------------+
            |
            v
+--------------------------------------------------+
|              AWS (Serverless)                    |
|                                                  |
|  API Gateway                                     |
|      |                                           |
|  Lambda (NestJS)                                 |
|      |-- ScoreController                         |
|      |-- ScoreApplicationService                 |
|      |-- ScoreDomain                             |
|      |-- DynamoDbScoreRepository                 |
|                                                  |
|  DynamoDB (tabla: scores)                        |
+--------------------------------------------------+
```

---

## Componentes por Unidad

### unit-frontend (17 componentes)

**Motor de juego (Phaser)**:
- `GameEngine` — inicialización y loop principal
- `SceneManager` — gestión de escenas
- `MapManager` — tablero, bloques, tiles
- `PlayerController` — input y estado del jugador humano
- `EnemyController` — IA y estado del enemigo
- `BombManager` — ciclo de vida de bombas y explosiones
- `PowerUpManager` — aparición y recolección de power-ups
- `LevelManager` — progresión y dificultad
- `GameManager` — orquestador central de la partida

**Servicios de infraestructura frontend**:
- `InputService` — captura de teclado desacoplada
- `AudioService` — efectos de sonido y música
- `AssetLoaderService` — precarga de assets
- `GameOrchestrationService` — puente Phaser ↔ React
- `ScoreApiClient` — cliente HTTP hacia el backend

**UI React**:
- `HUDComponent` — overlay de estado en partida
- `UIScreens` — menú, setup, game over, ranking

### unit-backend (5 componentes)

- `ScoreController` — adaptador de entrada HTTP (NestJS)
- `ScoreApplicationService` — casos de uso
- `ScoreDomain` — entidad Score y reglas de negocio
- `IScoreRepository` + `DynamoDbScoreRepository` — puerto y adaptador de persistencia
- `CdkInfrastructureStack` — infraestructura AWS como código

---

## Patrones Arquitectónicos

| Patrón | Aplicado en | Motivo |
|---|---|---|
| Hexagonal (Ports & Adapters) | unit-backend | Separación dominio / infraestructura, testabilidad |
| Event-driven (EventEmitter) | unit-frontend (Phaser ↔ React) | Desacoplar loop de juego de la UI React |
| Repository Pattern | unit-backend | Abstraer DynamoDB del dominio |
| Component-based | unit-frontend (React) | Reutilización y separación de pantallas |
| Scene-based | unit-frontend (Phaser) | Gestión de estados del juego como escenas |

---

## Interfaces Clave entre Unidades

### ScoreApiClient → Backend API

```
POST /scores
Body: { alias: string, points: number, level: number }

GET /scores/ranking?limit=10
Response: [{ alias, points, level, timestamp, position }]
```

---

## Referencias a Artefactos Detallados

- Componentes completos: `components.md`
- Firmas de métodos: `component-methods.md`
- Definición de servicios: `services.md`
- Dependencias y flujos: `component-dependency.md`
