# Unidades de Trabajo — Juego tipo Bomberman

## Estrategia de Descomposición

El sistema se divide en **2 unidades independientes** que pueden desarrollarse en paralelo una vez definidas las interfaces entre ellas. Cada unidad tiene su propio repositorio lógico, stack tecnológico, ciclo de pruebas y despliegue.

---

## Unidad 1: unit-frontend

**Descripción**: Motor de juego completo, lógica de partida, IA de enemigos, UI y comunicación con el backend.

**Tecnología**: Phaser.js + React + Vite + SCSS + TypeScript + Vitest

**Estructura de directorios**:
```
unit-frontend/
├── src/
│   ├── game/                  # Lógica Phaser (escenas, entidades, managers)
│   │   ├── scenes/            # MainMenuScene, GameScene, GameOverScene, RankingScene
│   │   ├── entities/          # Player, Enemy, Bomb, PowerUp, Block
│   │   ├── managers/          # GameManager, MapManager, BombManager, PowerUpManager, LevelManager
│   │   ├── ai/                # EnemyController, algoritmos de IA
│   │   ├── input/             # InputService
│   │   └── config/            # Configuración de niveles, dificultad, controles
│   ├── ui/                    # Componentes React
│   │   ├── screens/           # MainMenuScreen, PlayerSetupScreen, GameOverScreen, RankingScreen
│   │   ├── hud/               # HUDComponent
│   │   └── store/             # Estado compartido Phaser <-> React (Zustand o Context)
│   ├── services/              # ScoreApiClient, AudioService, AssetLoaderService
│   └── types/                 # Tipos e interfaces TypeScript compartidos
├── test/
│   ├── unit/                  # Pruebas unitarias (Vitest)
│   └── integration/           # Pruebas de integración
├── public/                    # Assets estáticos (sprites, audio, tilemaps)
├── vite.config.ts
├── vitest.config.ts
└── package.json
```

**Responsabilidades**:
- Loop de juego completo (60 FPS)
- Lógica de colisiones, explosiones y power-ups
- IA de enemigos (movimiento, persecución, colocación de bombas)
- Progresión de niveles y dificultad
- UI React (menús, HUD, pantallas)
- Envío y consulta de puntuaciones al backend

**Interfaz de salida** (hacia unit-backend):
```
POST /scores  { alias, points, level }
GET  /scores/ranking?limit=10
```

**Criterios de completitud**:
- Partida completa jugable (inicio → niveles → fin)
- Cobertura Vitest ≥ 60%
- Build de producción generado con `vite build`

---

## Unidad 2: unit-backend

**Descripción**: API serverless de puntuaciones y ranking, infraestructura AWS como código.

**Tecnología**: NestJS + AWS CDK + DynamoDB + TypeScript + Jest + Cucumber

**Estructura de directorios**:
```
unit-backend/
├── src/
│   ├── domain/                # Entidad Score, reglas de negocio puras
│   ├── application/           # Casos de uso: SaveScore, GetRanking
│   ├── ports/                 # IScoreRepository (interfaz)
│   └── infrastructure/        # Adaptadores: NestJS controllers, DynamoDB repository, Lambda handler
├── cdk/                       # AWS CDK stack (Lambda, API GW, DynamoDB)
├── test/
│   ├── unit/                  # Jest (dominio y aplicación sin AWS)
│   └── integration/           # Cucumber (feature files + step definitions)
├── jest.config.ts
├── tsconfig.json
└── package.json
```

**Responsabilidades**:
- Endpoint POST /scores: validar y persistir puntuación
- Endpoint GET /scores/ranking: devolver top N puntuaciones
- Infraestructura CDK: Lambda + API Gateway + DynamoDB
- Arquitectura hexagonal estricta

**Interfaz de entrada** (desde unit-frontend):
```
POST /scores  Body: { alias: string, points: number, level: number }
GET  /scores/ranking  Query: { limit?: number }
```

**Criterios de completitud**:
- Endpoints funcionales desplegados en AWS
- Cobertura Jest + Cucumber ≥ 80%
- `cdk deploy` exitoso en entorno dev

---

## Orden de Desarrollo Recomendado

1. **unit-backend** primero — define el contrato de API que unit-frontend consumirá
2. **unit-frontend** — puede desarrollarse en paralelo usando mocks del backend hasta que esté disponible
