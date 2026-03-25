# Documento de Requisitos — Juego tipo Bomberman

## Análisis de Intent

- **Solicitud del usuario**: Diseñar un juego similar a Bomberman
- **Tipo de solicitud**: Nuevo proyecto (Greenfield)
- **Alcance estimado**: Sistema completo — motor de juego, lógica, UI, backend de puntuaciones
- **Complejidad estimada**: Compleja — lógica de juego, colisiones, IA, múltiples niveles, backend serverless

---

## Stack Tecnológico Definido

| Capa | Tecnología |
|---|---|
| Motor de juego | Phaser.js (juego 2D web) |
| Frontend / UI | React + Vite (menús, HUD, pantallas) |
| Estilos | SCSS |
| Backend | NestJS + AWS CDK (Serverless) |
| Base de datos | DynamoDB (puntuaciones) |
| Pruebas frontend | Vitest (cobertura mínima 60%) |
| Pruebas backend | Jest + Cucumber (cobertura mínima 80%) |
| Lenguaje | TypeScript (strict) |

---

## Requisitos Funcionales

### RF-01: Modalidad de Juego
- El juego soporta hasta **2 jugadores humanos** simultáneos en la misma pantalla (multijugador local)
- El juego incluye hasta **2 enemigos controlados por IA** en el mismo mapa
- Los jugadores humanos y la IA compiten en el mismo tablero

### RF-02: Mecánicas Básicas (Core Gameplay)
- El jugador puede moverse en 4 direcciones (arriba, abajo, izquierda, derecha) sobre una cuadrícula
- El jugador puede colocar bombas con un límite configurable de bombas activas simultáneas
- Las bombas explotan después de un tiempo fijo, generando una onda de explosión en cruz
- Las explosiones destruyen bloques destructibles y eliminan jugadores/enemigos en su rango
- Los bloques indestructibles actúan como paredes permanentes
- Cada jugador tiene un número de vidas; al perderlas todas queda eliminado

### RF-03: Power-ups
- Los bloques destructibles pueden contener power-ups al ser destruidos
- Power-ups disponibles (mínimo):
  - Aumento de rango de explosión
  - Aumento de número máximo de bombas simultáneas
  - Aumento de velocidad de movimiento
  - Escudo temporal (invulnerabilidad breve)

### RF-04: Niveles y Progresión
- El juego incluye múltiples niveles/mapas con dificultad progresiva
- Cada nivel tiene un diseño de mapa diferente (disposición de bloques y power-ups)
- La dificultad aumenta incrementando la velocidad y agresividad de los enemigos IA
- Al completar todos los niveles se muestra una pantalla de victoria

### RF-05: Enemigos con IA
- Los enemigos se mueven de forma autónoma por el mapa
- La IA evita sus propias explosiones (comportamiento básico de supervivencia)
- La IA persigue a los jugadores humanos cuando están en rango
- La IA puede colocar bombas estratégicamente para bloquear o eliminar jugadores

### RF-06: Sistema de Puntuaciones
- Al finalizar una partida se registra la puntuación del jugador (basada en enemigos eliminados, tiempo, power-ups recogidos)
- Las puntuaciones se envían al backend y se almacenan en DynamoDB
- Existe una pantalla de ranking/leaderboard con las mejores puntuaciones globales
- El juego es anónimo: el jugador ingresa un nombre/alias antes de jugar (sin registro de cuenta)

### RF-07: Pantallas del Juego
- Pantalla de inicio (menú principal): jugar, ver ranking, opciones
- Pantalla de selección de modo (1 o 2 jugadores humanos)
- Pantalla de juego (HUD: vidas, puntuación, nivel actual, bombas disponibles)
- Pantalla de game over / victoria con puntuación final
- Pantalla de ranking global (top 10)

### RF-08: Controles
- Jugador 1: teclado (WASD + tecla de bomba)
- Jugador 2: teclado (flechas + tecla de bomba diferente)
- Soporte opcional para gamepad/joystick

---

## Requisitos No Funcionales

### RNF-01: Plataforma
- El juego corre íntegramente en el navegador web (browser game)
- Compatible con Chrome, Firefox y Edge en sus versiones actuales
- Resolución mínima soportada: 1024x768

### RNF-02: Rendimiento
- El juego debe mantener 60 FPS estables en hardware de gama media
- El tiempo de carga inicial no debe superar 5 segundos en conexión estándar
- Las llamadas al backend (guardar/leer puntuaciones) no deben bloquear el flujo del juego

### RNF-03: Arquitectura Backend
- Backend serverless sobre AWS (Lambda + API Gateway + DynamoDB)
- Infraestructura definida como código con AWS CDK (TypeScript)
- Arquitectura hexagonal en el backend (domain / application / infrastructure / ports)

### RNF-04: Calidad y Testing
- Cobertura de pruebas frontend (Vitest): mínimo **60%**
- Cobertura de pruebas backend (Jest + Cucumber): mínimo **80%**
- La lógica de dominio del backend debe ser testeable sin dependencias AWS
- Property-based testing aplicado parcialmente: funciones puras y transformaciones de datos

### RNF-05: Estilo Visual
- Arte vectorial / cartoon moderno 2D
- Estilo coherente entre personajes, enemigos, bloques y power-ups
- UI construida con React + SCSS (menús, HUD, pantallas de inicio/fin)

### RNF-06: Seguridad
- Proyecto clasificado como prototipo/experimental: reglas de seguridad estrictas no aplicadas
- Las APIs de puntuaciones deben validar el formato de entrada básico (evitar inyecciones)

### RNF-07: Mantenibilidad
- Código en TypeScript strict en frontend y backend
- Separación clara entre lógica de juego (Phaser), UI (React) y comunicación con backend
- Documentación de componentes principales

---

## Restricciones

- Sin sistema de autenticación ni cuentas de usuario (juego anónimo con alias)
- Sin multijugador online (solo local en la misma pantalla)
- El backend se limita a puntuaciones y ranking (no gestiona estado de partida)

---

## Criterios de Éxito

- Un jugador puede completar una partida completa (inicio → niveles → game over/victoria) sin errores
- Las puntuaciones se guardan y se muestran correctamente en el ranking
- El juego es jugable a 60 FPS en navegador moderno
- La cobertura de pruebas cumple los mínimos definidos
