import { Body, Controller, Get, HttpCode, Post, Query } from '@nestjs/common'
import { IsInt, IsString, MaxLength, Min, MinLength } from 'class-validator'
import { SaveScoreUseCase } from '../application/save-score.usecase'
import { GetRankingUseCase } from '../application/get-ranking.usecase'

export class SubmitScoreDto {
  @IsString()
  @MinLength(1)
  @MaxLength(20)
  alias!: string

  @IsInt()
  @Min(0)
  points!: number

  @IsInt()
  @Min(1)
  level!: number
}

@Controller('scores')
export class ScoreController {
  constructor(
    private readonly saveScore: SaveScoreUseCase,
    private readonly getRanking: GetRankingUseCase,
  ) {}

  @Post()
  @HttpCode(201)
  async submit(@Body() dto: SubmitScoreDto): Promise<void> {
    await this.saveScore.execute(dto)
  }

  @Get('ranking')
  async ranking(@Query('limit') limit?: string) {
    const parsed = limit ? parseInt(limit, 10) : undefined
    return this.getRanking.execute({ limit: parsed })
  }
}
