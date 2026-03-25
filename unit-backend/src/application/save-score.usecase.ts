import { Inject, Injectable } from '@nestjs/common'
import { Score } from '../domain/score.entity'
import { IScoreRepository, SCORE_REPOSITORY } from '../ports/score-repository.port'

export interface SaveScoreCommand {
  alias: string
  points: number
  level: number
}

@Injectable()
export class SaveScoreUseCase {
  constructor(
    @Inject(SCORE_REPOSITORY) private readonly repo: IScoreRepository,
  ) {}

  async execute(command: SaveScoreCommand): Promise<void> {
    const score = Score.create(command.alias, command.points, command.level)
    await this.repo.save(score)
  }
}
