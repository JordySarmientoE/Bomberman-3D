# Modelo de Lógica de Negocio — unit-backend

## Caso de Uso 1: SaveScore

**Flujo principal**:
1. Recibir `SaveScoreCommand` con alias, points, level
2. Validar alias (BR-01)
3. Validar points (BR-02)
4. Validar level (BR-03)
5. Crear entidad `Score` con timestamp UTC generado en servidor
6. Persistir via `IScoreRepository.save(score)`
7. Retornar void (fire-and-forget desde perspectiva del cliente)

**Flujo alternativo — validación falla**:
- Lanzar error de dominio con código correspondiente (BR-01, BR-02, BR-03)
- El adaptador de entrada (controller) lo traduce a HTTP 400

---

## Caso de Uso 2: GetRanking

**Flujo principal**:
1. Recibir `GetRankingQuery` con limit (default 10)
2. Validar limit (BR-04)
3. Consultar `IScoreRepository.findTopN(limit)`
4. Mapear resultados a `RankingEntry[]` añadiendo posición (1-based)
5. Retornar lista ordenada

**Flujo alternativo — sin registros**:
- Retornar lista vacía `[]`

---

## Diagrama de flujo (SaveScore)

```
[HTTP POST /scores]
       |
       v
[ScoreController] -- valida DTO (class-validator)
       |
       v
[ScoreApplicationService.saveScore()]
       |
       v
[ScoreDomain.create()] -- aplica BR-01, BR-02, BR-03
       |
       v
[IScoreRepository.save()] -- persiste en DynamoDB
       |
       v
[HTTP 201 Created]
```
