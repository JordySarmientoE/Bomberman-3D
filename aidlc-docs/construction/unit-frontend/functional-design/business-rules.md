# Reglas de Negocio — unit-frontend

## Movimiento
- BR-F01: El jugador solo puede moverse a celdas EMPTY
- BR-F02: El movimiento es en cuadrícula (tile-by-tile), no libre
- BR-F03: Dos entidades no pueden ocupar la misma celda simultáneamente

## Bombas
- BR-F04: Un jugador no puede colocar más bombas que su `maxBombs` activo
- BR-F05: La bomba explota tras 3 segundos (configurable por nivel)
- BR-F06: La explosión se propaga en cruz hasta `bombRange` tiles en cada dirección
- BR-F07: La explosión se detiene al encontrar un bloque WALL (indestructible)
- BR-F08: La explosión destruye bloques DESTRUCTIBLE y continúa
- BR-F09: Una bomba en el rango de otra explosión detona inmediatamente (reacción en cadena)
- BR-F10: El jugador que colocó la bomba puede ser eliminado por su propia explosión

## Power-ups
- BR-F11: BOMB_RANGE incrementa `bombRange` en +1 (máximo 5)
- BR-F12: BOMB_COUNT incrementa `maxBombs` en +1 (máximo 3)
- BR-F13: SPEED incrementa `speed` en +0.5 tiles/s (máximo 4)
- BR-F14: SHIELD otorga invulnerabilidad por 5 segundos
- BR-F15: Solo un jugador puede recoger un power-up (primero en llegar)

## Vidas y eliminación
- BR-F16: Un jugador pierde 1 vida al ser alcanzado por una explosión (salvo SHIELD activo)
- BR-F17: Al llegar a 0 vidas, el jugador queda eliminado (isAlive = false)
- BR-F18: Si ambos jugadores son eliminados → Game Over
- BR-F19: Si todos los enemigos son eliminados → Victoria del nivel

## Puntuación
- BR-F20: +100 puntos por enemigo eliminado
- BR-F21: +50 puntos por bloque destructible destruido
- BR-F22: Bonus de tiempo: +10 puntos por cada segundo restante al completar el nivel
- BR-F23: La puntuación es acumulativa entre niveles

## IA de enemigos
- BR-F24: El enemigo elige la dirección de movimiento que lo acerque al jugador más cercano
- BR-F25: Si hay una explosión activa o bomba a punto de explotar en su ruta, el enemigo la evita
- BR-F26: El enemigo coloca una bomba si hay un jugador en línea recta dentro de su rango
- BR-F27: La frecuencia de decisión de la IA aumenta con la dificultad
