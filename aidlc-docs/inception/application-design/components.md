# Componentes — Juego tipo Bomberman

## UNIDAD: unit-frontend

---

### 1. GameEngine
**Propósito**: Núcleo del juego. Orquesta el loop principal, escenas y ciclo de vida de Phaser.js.

**Responsabilidades**:
- Inicializar y configurar la instancia de Phaser.Game
- Gestionar la transición entre escenas (menú → juego → game over)
- Controlar el loop de actualización (update) y renderizado (render)
- Exponer eventos globales del juego al resto de componentes

---

### 2. SceneManager
**Propósito**: Gestiona las escenas del juego como unidades independientes de Phaser.

**Responsabilidades**:
- Registrar y activar escenas: MainMenuScene, GameScene, GameOverScene, RankingScene
- Pasar datos entre escenas (puntuación, nivel, alias del jugador)
- Manejar transiciones y efectos entre escenas

---

### 3. MapManager
**Propósito**: Carga, genera y gestiona el mapa/tablero de cada nivel.

**Responsabilidades**:
- Cargar la definición de mapa para cada nivel (grid de tiles)
- Distinguir entre bloques indestructibles, destructibles y celdas vacías
- Gestionar la destrucción de bloques y aparición de power-ups
- Proveer consultas de posición (¿está libre esta celda? ¿hay bloque aquí?)

---

### 4. PlayerController
**Propósito**: Gestiona el estado y comportamiento de cada jugador humano.

**Responsabilidades**:
- Leer input de teclado (WASD / flechas) y traducirlo a movimiento en la cuadrícula
- Gestionar el estado del jugador: posición, vidas, bombas activas, power-ups activos
- Colocar bombas respetando el límite configurado
- Detectar colisiones con explosiones, power-ups y bloques
- Notificar eliminación del jugador al GameManager

---

### 5. EnemyController
**Propósito**: Gestiona el estado y comportamiento de cada enemigo IA.

**Responsabilidades**:
- Ejecutar el algoritmo de IA para movimiento y decisiones
- Perseguir jugadores cuando están en rango de visión
- Evitar zonas de explosión activa o inminente
- Colocar bombas estratégicamente
- Escalar comportamiento según nivel de dificultad

---

### 6. BombManager
**Propósito**: Gestiona el ciclo de vida de todas las bombas en el mapa.

**Responsabilidades**:
- Registrar bombas colocadas con su posición, propietario y tiempo de detonación
- Ejecutar la explosión al vencer el temporizador
- Calcular el área de explosión (rango en cruz) considerando bloques indestructibles
- Notificar al MapManager, PlayerController y EnemyController sobre celdas afectadas
- Gestionar reacciones en cadena (bomba que detona otra bomba)

---

### 7. PowerUpManager
**Propósito**: Gestiona la aparición y recolección de power-ups.

**Responsabilidades**:
- Determinar qué power-up aparece al destruir un bloque (según probabilidad por nivel)
- Registrar power-ups activos en el mapa
- Detectar recolección por parte de un jugador y aplicar el efecto
- Gestionar duración de power-ups temporales (ej. escudo)

---

### 8. LevelManager
**Propósito**: Controla la progresión de niveles y la dificultad.

**Responsabilidades**:
- Mantener el nivel actual y la configuración de dificultad asociada
- Determinar condición de victoria del nivel (todos los enemigos eliminados)
- Cargar la configuración del siguiente nivel
- Notificar al GameManager cuando se completa o falla un nivel

---

### 9. GameManager
**Propósito**: Orquestador central del estado de la partida.

**Responsabilidades**:
- Mantener el estado global: jugadores activos, puntuación, nivel, fase de juego
- Coordinar inicio, pausa, reanudación y fin de partida
- Calcular puntuación final (enemigos eliminados, tiempo, power-ups)
- Disparar el flujo de guardado de puntuación al finalizar

---

### 10. HUDComponent (React)
**Propósito**: Interfaz de usuario superpuesta al canvas del juego.

**Responsabilidades**:
- Mostrar vidas, puntuación, nivel actual y bombas disponibles por jugador
- Actualizarse en tiempo real mediante eventos del GameManager
- Renderizarse sobre el canvas de Phaser sin interferir con el loop del juego

---

### 11. UIScreens (React)
**Propósito**: Pantallas de navegación fuera del loop de juego.

**Responsabilidades**:
- MainMenuScreen: opciones de jugar, ver ranking, configuración
- PlayerSetupScreen: ingreso de alias y selección de 1 o 2 jugadores
- GameOverScreen: mostrar resultado, puntuación y opciones (reintentar, menú)
- RankingScreen: mostrar top 10 de puntuaciones globales

---

### 12. ScoreApiClient
**Propósito**: Cliente HTTP para comunicación con el backend de puntuaciones.

**Responsabilidades**:
- Enviar puntuación al finalizar una partida (POST /scores)
- Obtener el ranking global (GET /scores/ranking)
- Manejar errores de red sin bloquear el flujo del juego (fire-and-forget para guardado)

---

## UNIDAD: unit-backend

---

### 13. ScoreController (NestJS)
**Propósito**: Punto de entrada HTTP para la API de puntuaciones.

**Responsabilidades**:
- Exponer endpoints REST: POST /scores, GET /scores/ranking
- Validar el formato del body de entrada con class-validator
- Delegar al ScoreApplicationService

---

### 14. ScoreApplicationService
**Propósito**: Caso de uso de la capa de aplicación (hexagonal).

**Responsabilidades**:
- Orquestar el flujo de guardar una puntuación
- Orquestar el flujo de obtener el ranking
- Invocar el dominio y el repositorio a través de los puertos definidos

---

### 15. ScoreDomain
**Propósito**: Lógica de negocio pura del dominio de puntuaciones.

**Responsabilidades**:
- Validar reglas de negocio: puntuación no negativa, alias no vacío, longitud máxima
- Calcular posición en el ranking
- Definir la entidad Score con sus invariantes

---

### 16. ScoreRepository (Puerto + Adaptador DynamoDB)
**Propósito**: Abstracción de persistencia para puntuaciones.

**Responsabilidades**:
- Puerto (interfaz): definir contrato de guardar y consultar puntuaciones
- Adaptador: implementar el puerto usando AWS SDK v3 + DynamoDB
- Consultar top N puntuaciones ordenadas por score descendente

---

### 17. CdkInfrastructureStack
**Propósito**: Definición de infraestructura AWS como código con CDK.

**Responsabilidades**:
- Definir la tabla DynamoDB (scores)
- Definir la función Lambda con el handler de NestJS
- Definir el API Gateway REST con los endpoints /scores
- Gestionar permisos IAM entre recursos
- Soportar configuración por entorno (dev, prod) vía CDK context
