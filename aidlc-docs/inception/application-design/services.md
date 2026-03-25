# Servicios — Juego tipo Bomberman

## UNIDAD: unit-frontend

### GameOrchestrationService
**Capa**: Coordinación entre motor de juego y UI React

**Responsabilidades**:
- Actuar como puente entre el loop de Phaser y los componentes React (HUD, pantallas)
- Emitir eventos de estado del juego que React puede suscribir (EventEmitter / Zustand store)
- Coordinar el inicio de partida desde la UI hasta el GameEngine

**Interacciones**:
- Recibe eventos de: GameManager (score, lives, level changes)
- Emite hacia: HUDComponent, UIScreens (via store o context)

---

### InputService
**Capa**: Infraestructura de input

**Responsabilidades**:
- Centralizar la captura de teclado para ambos jugadores
- Mapear teclas a acciones abstractas (MOVE_UP, MOVE_DOWN, PLACE_BOMB)
- Soportar configuración de controles por jugador
- Desacoplar PlayerController del API de teclado de Phaser

**Interacciones**:
- Provee input a: PlayerController (jugador 1 y 2)

---

### AudioService
**Capa**: Infraestructura de audio

**Responsabilidades**:
- Reproducir efectos de sonido (explosión, power-up, muerte, victoria)
- Gestionar música de fondo por escena
- Respetar configuración de volumen del usuario

**Interacciones**:
- Suscribe eventos de: BombManager, PowerUpManager, GameManager

---

### AssetLoaderService
**Capa**: Infraestructura de assets

**Responsabilidades**:
- Precargar sprites, tilemaps, audio y fuentes en la escena de precarga de Phaser
- Proveer referencias a assets cargados al resto de componentes

---

## UNIDAD: unit-backend

### ScoreApplicationService
**Capa**: Aplicación (hexagonal)

**Responsabilidades**:
- Caso de uso `SaveScore`: validar, crear entidad Score, persistir vía repositorio
- Caso de uso `GetRanking`: consultar top N scores, mapear a DTO de respuesta

**Interacciones**:
- Depende de: IScoreRepository (puerto de salida)
- Invocado por: ScoreController (adaptador de entrada)

---

### Nota sobre servicios de infraestructura AWS

Los siguientes no son servicios de aplicación sino adaptadores de infraestructura:
- `DynamoDbScoreRepository` — implementa `IScoreRepository` usando AWS SDK v3
- `LambdaHandler` — bootstrap de NestJS dentro del contexto Lambda (usando `@vendia/serverless-express` o similar)
