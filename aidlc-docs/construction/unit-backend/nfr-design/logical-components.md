# Componentes Lógicos de Infraestructura — unit-backend

## API Gateway REST
- Recurso: `/scores`
- Métodos: POST (guardar), GET (ranking)
- Integración: Lambda Proxy
- CORS: habilitado para todos los orígenes (prototipo)

## Lambda Function
- Runtime: Node.js 24
- Handler: bootstrap NestJS con `@vendia/serverless-express`
- Memoria: 256 MB
- Timeout: 10 segundos
- Variables de entorno: `DYNAMODB_TABLE_NAME`, `AWS_REGION`

## DynamoDB Table: `scores`
- Partition key: `id` (String, UUID)
- Sort key: ninguno
- GSI: `points-index` (partition key: `alias` placeholder, sort key: `points` DESC) — para consulta de ranking
- Billing: on-demand
- TTL: no aplica

## IAM Role (Lambda Execution Role)
- Permisos: `dynamodb:PutItem`, `dynamodb:Query`, `dynamodb:Scan`
- Scope: solo la tabla `scores`
