# Diseño de Infraestructura — unit-backend

## Recursos AWS (CDK Stack: `BombermanBackendStack`)

### DynamoDB
```typescript
const scoresTable = new dynamodb.Table(this, 'ScoresTable', {
  tableName: 'bomberman-scores',
  partitionKey: { name: 'id', type: dynamodb.AttributeType.STRING },
  billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
  removalPolicy: cdk.RemovalPolicy.RETAIN,
})

// GSI para consultar ranking por puntuación
scoresTable.addGlobalSecondaryIndex({
  indexName: 'points-index',
  partitionKey: { name: 'gsiPk', type: dynamodb.AttributeType.STRING }, // valor fijo 'SCORE'
  sortKey: { name: 'points', type: dynamodb.AttributeType.NUMBER },
  projectionType: dynamodb.ProjectionType.ALL,
})
```

### Lambda
```typescript
const backendFn = new lambda.Function(this, 'BackendFunction', {
  runtime: lambda.Runtime.NODEJS_20_X,
  handler: 'dist/lambda.handler',
  code: lambda.Code.fromAsset('dist'),
  memorySize: 256,
  timeout: cdk.Duration.seconds(10),
  environment: {
    DYNAMODB_TABLE_NAME: scoresTable.tableName,
  },
})
scoresTable.grantReadWriteData(backendFn)
```

### API Gateway
```typescript
const api = new apigateway.RestApi(this, 'BombermanApi', {
  restApiName: 'bomberman-api',
  defaultCorsPreflightOptions: {
    allowOrigins: apigateway.Cors.ALL_ORIGINS,
    allowMethods: apigateway.Cors.ALL_METHODS,
  },
})

const scores = api.root.addResource('scores')
scores.addMethod('POST', new apigateway.LambdaIntegration(backendFn))
scores.addMethod('GET', new apigateway.LambdaIntegration(backendFn))
```
