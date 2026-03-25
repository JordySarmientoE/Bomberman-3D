import { NestFactory } from '@nestjs/core'
import { ValidationPipe, Module } from '@nestjs/common'
import { APP_PIPE } from '@nestjs/core'
import { ScoreController } from './infrastructure/score.controller'
import { SaveScoreUseCase } from './application/save-score.usecase'
import { GetRankingUseCase } from './application/get-ranking.usecase'
import { InMemoryScoreRepository } from './infrastructure/in-memory-score.repository'
import { SCORE_REPOSITORY } from './ports/score-repository.port'

@Module({
  controllers: [ScoreController],
  providers: [
    SaveScoreUseCase,
    GetRankingUseCase,
    { provide: SCORE_REPOSITORY, useClass: InMemoryScoreRepository },
    { provide: APP_PIPE, useValue: new ValidationPipe({ transform: true, whitelist: true }) },
  ],
})
class LocalAppModule {}

async function bootstrap() {
  const app = await NestFactory.create(LocalAppModule)
  app.enableCors({ origin: '*' })
  await app.listen(3001)
  console.log('Backend local corriendo en http://localhost:3001')
}

bootstrap()
