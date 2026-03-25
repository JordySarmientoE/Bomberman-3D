import { SaveScoreUseCase } from '../../src/application/save-score.usecase'
import { IScoreRepository } from '../../src/ports/score-repository.port'
import { Score } from '../../src/domain/score.entity'

const mockRepo: jest.Mocked<IScoreRepository> = {
  save: jest.fn(),
  findTopN: jest.fn(),
}

describe('SaveScoreUseCase', () => {
  let useCase: SaveScoreUseCase

  beforeEach(() => {
    jest.clearAllMocks()
    useCase = new SaveScoreUseCase(mockRepo)
  })

  it('guarda una puntuación válida', async () => {
    await useCase.execute({ alias: 'Player1', points: 200, level: 3 })
    expect(mockRepo.save).toHaveBeenCalledTimes(1)
    const saved: Score = mockRepo.save.mock.calls[0][0]
    expect(saved.alias).toBe('Player1')
    expect(saved.points).toBe(200)
  })

  it('propaga errores de dominio', async () => {
    await expect(useCase.execute({ alias: '', points: 0, level: 1 }))
      .rejects.toMatchObject({ code: 'INVALID_ALIAS' })
  })
})
