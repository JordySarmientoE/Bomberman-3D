import { Injectable } from '@nestjs/common'
import { Score } from '../domain/score.entity'
import { IScoreRepository } from '../ports/score-repository.port'

@Injectable()
export class InMemoryScoreRepository implements IScoreRepository {
  private scores: Score[] = []

  async save(score: Score): Promise<void> {
    this.scores.push(score)
  }

  async findTopN(limit: number): Promise<Score[]> {
    return [...this.scores]
      .sort((a, b) => b.points - a.points || a.timestamp.getTime() - b.timestamp.getTime())
      .slice(0, limit)
  }
}
