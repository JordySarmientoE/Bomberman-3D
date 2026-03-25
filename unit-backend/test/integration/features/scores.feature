# language: es
Característica: Gestión de puntuaciones

  Escenario: Guardar una puntuación válida
    Dado que el jugador "Player1" terminó el nivel 3 con 500 puntos
    Cuando se envía la puntuación al sistema
    Entonces la puntuación se guarda correctamente

  Escenario: Rechazar alias vacío
    Dado que el jugador "" terminó el nivel 1 con 100 puntos
    Cuando se envía la puntuación al sistema
    Entonces el sistema rechaza la solicitud con error "INVALID_ALIAS"

  Escenario: Obtener ranking vacío
    Dado que no hay puntuaciones registradas
    Cuando se solicita el ranking
    Entonces se retorna una lista vacía

  Escenario: Obtener ranking con puntuaciones
    Dado que existen las siguientes puntuaciones:
      | alias  | points | level |
      | Alice  | 500    | 3     |
      | Bob    | 300    | 2     |
    Cuando se solicita el ranking con límite 10
    Entonces el primer lugar es "Alice" con 500 puntos
