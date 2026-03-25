# Requisitos No Funcionales — unit-backend

## Rendimiento
- Latencia p99 de POST /scores: < 500ms (incluyendo escritura DynamoDB)
- Latencia p99 de GET /scores/ranking: < 300ms
- Las llamadas al backend no bloquean el loop del juego (cliente usa fire-and-forget para POST)

## Escalabilidad
- Lambda escala automáticamente con la demanda (serverless)
- DynamoDB en modo on-demand (sin provisioned capacity)
- Sin estado en Lambda — cada invocación es independiente

## Disponibilidad
- SLA objetivo: 99.9% (heredado de AWS Lambda + API Gateway)
- Sin requisitos de DR activo-activo para este prototipo

## Seguridad
- Proyecto clasificado como prototipo: sin autenticación en endpoints
- Validación básica de entrada con `class-validator` para prevenir datos malformados
- Sin CORS restrictivo (acepta desde cualquier origen para facilitar desarrollo)

## Mantenibilidad
- Arquitectura hexagonal estricta: dominio sin dependencias externas
- Cobertura mínima: 80% (líneas, ramas, funciones)
- TypeScript strict mode
- Logs estructurados en JSON (CloudWatch)

## Testabilidad
- Dominio y aplicación testeables sin AWS (mocks de repositorio)
- Tests de integración con Cucumber (feature files en español)
- Property-based testing para funciones puras de dominio (validaciones, cálculo de ranking)
