import { Given, When, Then, Before } from '@cucumber/cucumber'
import assert from 'assert'
import { SaveScoreUseCase } from '../../../src/application/save-score.usecase'
import { GetRankingUseCase } from '../../../src/application/get-ranking.usecase'
import { IScoreRepository } from '../../../src/ports/score-repository.port'
import { Score } from '../../../src/domain/score.entity'

// In-memory repository para tests de integración
class InMemoryScoreRepository implements IScoreRepository {
  private scores: Score[] = []

  async save(score: Score): Promise<void> {
    this.scores.push(score)
  }

  async findTopN(limit: number): Promise<Score[]> {
    return [...this.scores]
      .sort((a, b) => b.points - a.points || a.timestamp.getTime() - b.timestamp.getTime())
      .slice(0, limit)
  }

  clear() { this.scores = [] }
}

const repo = new InMemoryScoreRepository()
const saveUseCase = new SaveScoreUseCase(repo)
const getRankingUseCase = new GetRankingUseCase(repo)

let currentAlias: string
let currentPoints: number
let currentLevel: number
let lastError: Error | null
let rankingResult: Awaited<ReturnType<typeof getRankingUseCase.execute>>

Before(() => {
  repo.clear()
  lastError = null
})

Given('que el jugador {string} terminó el nivel {int} con {int} puntos', (alias: string, level: number, points: number) => {
  currentAlias = alias
  currentLevel = level
  currentPoints = points
})

When('se envía la puntuación al sistema', async () => {
  try {
    await saveUseCase.execute({ alias: currentAlias, points: currentPoints, level: currentLevel })
  } catch (e) {
    lastError = e as Error
  }
})

Then('la puntuación se guarda correctamente', () => {
  assert.strictEqual(lastError, null)
})

Then('el sistema rechaza la solicitud con error {string}', (code: string) => {
  assert.ok(lastError, 'Se esperaba un error')
  assert.ok(lastError.message.includes(code), `Error esperado: ${code}, recibido: ${lastError.message}`)
})

Given('que no hay puntuaciones registradas', () => { /* repo ya limpio */ })

When('se solicita el ranking', async () => {
  rankingResult = await getRankingUseCase.execute()
})

Then('se retorna una lista vacía', () => {
  assert.strictEqual(rankingResult.length, 0)
})

Given('que existen las siguientes puntuaciones:', async (dataTable: { hashes: () => Array<{ alias: string; points: string; level: string }> }) => {
  for (const row of dataTable.hashes()) {
    await saveUseCase.execute({ alias: row.alias, points: parseInt(row.points), level: parseInt(row.level) })
  }
})

When('se solicita el ranking con límite {int}', async (limit: number) => {
  rankingResult = await getRankingUseCase.execute({ limit })
})

Then('el primer lugar es {string} con {int} puntos', (alias: string, points: number) => {
  assert.strictEqual(rankingResult[0].alias, alias)
  assert.strictEqual(rankingResult[0].points, points)
  assert.strictEqual(rankingResult[0].position, 1)
})
