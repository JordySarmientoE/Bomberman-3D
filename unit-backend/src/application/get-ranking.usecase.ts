import { Inject, Injectable } from '@nestjs/common'
import { Score } from '../domain/score.entity'
import { IScoreRepository, SCORE_REPOSITORY } from '../ports/score-repository.port'

export interface RankingEntry {
  position: number
  alias: string
  points: number
  level: number
  timestamp: string
}

export interface GetRankingQuery {
  limit?: number
}

@Injectable()
export class GetRankingUseCase {
  constructor(
    @Inject(SCORE_REPOSITORY) private readonly repo: IScoreRepository,
  ) {}

  async execute(query: GetRankingQuery = {}): Promise<RankingEntry[]> {
    const limit = query.limit ?? 10
    if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
      throw new Error('INVALID_LIMIT')
    }
    const scores: Score[] = await this.repo.findTopN(limit)
    return scores.map((s, i) => ({
      position: i + 1,
      alias: s.alias,
      points: s.points,
      level: s.level,
      timestamp: s.timestamp.toISOString(),
    }))
  }
}
