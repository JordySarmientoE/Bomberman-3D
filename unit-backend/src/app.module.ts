import { Module } from '@nestjs/common'
import { APP_PIPE } from '@nestjs/core'
import { ValidationPipe } from '@nestjs/common'
import { ScoreController } from './infrastructure/score.controller'
import { SaveScoreUseCase } from './application/save-score.usecase'
import { GetRankingUseCase } from './application/get-ranking.usecase'
import { DynamoDbScoreRepository } from './infrastructure/dynamodb-score.repository'
import { SCORE_REPOSITORY } from './ports/score-repository.port'

@Module({
  controllers: [ScoreController],
  providers: [
    SaveScoreUseCase,
    GetRankingUseCase,
    { provide: SCORE_REPOSITORY, useClass: DynamoDbScoreRepository },
    { provide: APP_PIPE, useValue: new ValidationPipe({ transform: true, whitelist: true }) },
  ],
})
export class AppModule {}
