# Modelo de Lógica de Negocio — unit-frontend

## Loop principal del juego (GameScene.update)

```
cada frame (delta ms):
  1. InputService.poll()           → acciones de jugadores
  2. PlayerController.update()     → mover jugadores, colocar bombas
  3. EnemyController.update()      → mover enemigos, colocar bombas (IA)
  4. BombManager.update()          → decrementar fusibles, detonar
  5. PowerUpManager.update()       → verificar recolección, expirar shields
  6. LevelManager.checkVictory()   → ¿todos los enemigos eliminados?
  7. GameManager.checkGameOver()   → ¿todos los jugadores eliminados?
  8. HUD.sync()                    → actualizar estado en React
```

## Flujo de explosión (BombManager)

```
1. Fusible llega a 0
2. Calcular celdas afectadas en cruz (hasta range o WALL)
3. Para cada celda afectada:
   a. Si hay DESTRUCTIBLE → destruir, notificar PowerUpManager
   b. Si hay jugador/enemigo → notificar eliminación
   c. Si hay otra bomba → detonar inmediatamente (recursivo)
4. Renderizar animación de explosión
5. Liberar bomba del registro del propietario
```

## Flujo de IA (EnemyController)

```
cada N ms (según dificultad):
  1. Obtener posición de jugadores vivos
  2. Calcular distancia Manhattan a cada jugador
  3. Si jugador en línea recta y dentro de rango → colocar bomba
  4. Calcular dirección de movimiento (BFS hacia jugador más cercano)
  5. Filtrar direcciones con explosiones activas o bombas inminentes
  6. Mover a la dirección más segura que acerque al objetivo
```
