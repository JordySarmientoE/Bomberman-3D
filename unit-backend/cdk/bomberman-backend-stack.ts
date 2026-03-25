import * as cdk from 'aws-cdk-lib'
import * as dynamodb from 'aws-cdk-lib/aws-dynamodb'
import * as lambda from 'aws-cdk-lib/aws-lambda'
import * as apigateway from 'aws-cdk-lib/aws-apigateway'
import { Construct } from 'constructs'

export class BombermanBackendStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props)

    const scoresTable = new dynamodb.Table(this, 'ScoresTable', {
      tableName: `bomberman-scores-${this.node.tryGetContext('env') ?? 'dev'}`,
      partitionKey: { name: 'id', type: dynamodb.AttributeType.STRING },
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
      removalPolicy: cdk.RemovalPolicy.RETAIN,
    })

    scoresTable.addGlobalSecondaryIndex({
      indexName: 'points-index',
      partitionKey: { name: 'gsiPk', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'points', type: dynamodb.AttributeType.NUMBER },
      projectionType: dynamodb.ProjectionType.ALL,
    })

    const backendFn = new lambda.Function(this, 'BackendFunction', {
      runtime: lambda.Runtime.NODEJS_20_X,
      handler: 'lambda.handler',
      code: lambda.Code.fromAsset('../unit-backend/dist'),
      memorySize: 256,
      timeout: cdk.Duration.seconds(10),
      environment: {
        DYNAMODB_TABLE_NAME: scoresTable.tableName,
      },
    })

    scoresTable.grantReadWriteData(backendFn)

    const api = new apigateway.RestApi(this, 'BombermanApi', {
      restApiName: 'bomberman-api',
      defaultCorsPreflightOptions: {
        allowOrigins: apigateway.Cors.ALL_ORIGINS,
        allowMethods: apigateway.Cors.ALL_METHODS,
      },
    })

    const scores = api.root.addResource('scores')
    const integration = new apigateway.LambdaIntegration(backendFn)
    scores.addMethod('POST', integration)

    const ranking = scores.addResource('ranking')
    ranking.addMethod('GET', integration)

    new cdk.CfnOutput(this, 'ApiUrl', { value: api.url })
  }
}
