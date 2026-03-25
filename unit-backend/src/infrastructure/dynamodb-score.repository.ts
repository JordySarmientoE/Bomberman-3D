import { Injectable } from '@nestjs/common'
import { DynamoDBClient } from '@aws-sdk/client-dynamodb'
import { DynamoDBDocumentClient, PutCommand, QueryCommand } from '@aws-sdk/lib-dynamodb'
import { Score } from '../domain/score.entity'
import { IScoreRepository } from '../ports/score-repository.port'

@Injectable()
export class DynamoDbScoreRepository implements IScoreRepository {
  private readonly client: DynamoDBDocumentClient
  private readonly tableName: string

  constructor() {
    const raw = new DynamoDBClient({})
    this.client = DynamoDBDocumentClient.from(raw)
    this.tableName = process.env['DYNAMODB_TABLE_NAME'] ?? 'bomberman-scores'
  }

  async save(score: Score): Promise<void> {
    await this.client.send(new PutCommand({
      TableName: this.tableName,
      Item: {
        id: score.id,
        alias: score.alias,
        points: score.points,
        level: score.level,
        timestamp: score.timestamp.toISOString(),
        gsiPk: 'SCORE',
      },
    }))
  }

  async findTopN(limit: number): Promise<Score[]> {
    const result = await this.client.send(new QueryCommand({
      TableName: this.tableName,
      IndexName: 'points-index',
      KeyConditionExpression: 'gsiPk = :pk',
      ExpressionAttributeValues: { ':pk': 'SCORE' },
      ScanIndexForward: false,
      Limit: limit,
    }))

    return (result.Items ?? []).map((item) =>
      Score.reconstitute({
        id: item['id'] as string,
        alias: item['alias'] as string,
        points: item['points'] as number,
        level: item['level'] as number,
        timestamp: new Date(item['timestamp'] as string),
      }),
    )
  }
}
