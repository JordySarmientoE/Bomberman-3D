# Entidades de Dominio — unit-backend

## Score (Entidad raíz)

```typescript
interface Score {
  id: string           // UUID generado al crear
  alias: string        // Nombre del jugador (1-20 caracteres, sin espacios al inicio/fin)
  points: number       // Puntuación total (entero >= 0)
  level: number        // Último nivel alcanzado (entero >= 1)
  timestamp: Date      // Fecha/hora de la partida (UTC)
}
```

### Invariantes de dominio
- `alias` no puede estar vacío ni ser solo espacios
- `alias` máximo 20 caracteres
- `points` debe ser >= 0
- `level` debe ser >= 1
- `timestamp` no puede ser fecha futura

## RankingEntry (DTO de salida)

```typescript
interface RankingEntry {
  position: number     // Posición en el ranking (1-based)
  alias: string
  points: number
  level: number
  timestamp: string    // ISO 8601
}
```

## Comandos y Queries

```typescript
interface SaveScoreCommand {
  alias: string
  points: number
  level: number
}

interface GetRankingQuery {
  limit: number   // default: 10, max: 100
}
```
