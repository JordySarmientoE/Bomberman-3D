import { Score } from '../domain/score.entity'

export interface IScoreRepository {
  save(score: Score): Promise<void>
  findTopN(limit: number): Promise<Score[]>
}

export const SCORE_REPOSITORY = Symbol('IScoreRepository')
