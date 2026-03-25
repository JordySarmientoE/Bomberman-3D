import { GetRankingUseCase } from '../../src/application/get-ranking.usecase'
import { IScoreRepository } from '../../src/ports/score-repository.port'
import { Score } from '../../src/domain/score.entity'

const mockRepo: jest.Mocked<IScoreRepository> = {
  save: jest.fn(),
  findTopN: jest.fn(),
}

const makeScore = (alias: string, points: number) =>
  Score.reconstitute({ id: '1', alias, points, level: 1, timestamp: new Date('2026-01-01') })

describe('GetRankingUseCase', () => {
  let useCase: GetRankingUseCase

  beforeEach(() => {
    jest.clearAllMocks()
    useCase = new GetRankingUseCase(mockRepo)
  })

  it('retorna ranking con posiciones', async () => {
    mockRepo.findTopN.mockResolvedValue([
      makeScore('Alice', 500),
      makeScore('Bob', 300),
    ])
    const result = await useCase.execute({ limit: 2 })
    expect(result[0].position).toBe(1)
    expect(result[0].alias).toBe('Alice')
    expect(result[1].position).toBe(2)
  })

  it('usa limit 10 por defecto', async () => {
    mockRepo.findTopN.mockResolvedValue([])
    await useCase.execute()
    expect(mockRepo.findTopN).toHaveBeenCalledWith(10)
  })

  it('retorna lista vacía si no hay puntuaciones', async () => {
    mockRepo.findTopN.mockResolvedValue([])
    const result = await useCase.execute()
    expect(result).toEqual([])
  })

  it('lanza error si limit es inválido', async () => {
    await expect(useCase.execute({ limit: 0 })).rejects.toThrow('INVALID_LIMIT')
    await expect(useCase.execute({ limit: 101 })).rejects.toThrow('INVALID_LIMIT')
  })
})
