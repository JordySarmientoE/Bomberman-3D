# Reglas de Negocio — unit-backend

## BR-01: Validación de alias
- No puede estar vacío o ser solo espacios en blanco
- Longitud: 1–20 caracteres
- Se aplica trim antes de persistir
- Error: `INVALID_ALIAS`

## BR-02: Validación de puntuación
- Debe ser un entero >= 0
- No se aceptan valores negativos ni decimales
- Error: `INVALID_POINTS`

## BR-03: Validación de nivel
- Debe ser un entero >= 1
- Error: `INVALID_LEVEL`

## BR-04: Límite de ranking
- El parámetro `limit` debe estar entre 1 y 100
- Si no se provee, el default es 10
- Error: `INVALID_LIMIT`

## BR-05: Ordenamiento del ranking
- Las puntuaciones se ordenan por `points` descendente
- En caso de empate, se ordena por `timestamp` ascendente (el más antiguo primero)

## BR-06: Unicidad de registros
- No hay restricción de unicidad por alias — un mismo jugador puede tener múltiples entradas
- Cada partida genera un registro independiente

## BR-07: Timestamp
- El timestamp se genera en el servidor al momento de recibir la solicitud (no lo envía el cliente)
- Se almacena en UTC
