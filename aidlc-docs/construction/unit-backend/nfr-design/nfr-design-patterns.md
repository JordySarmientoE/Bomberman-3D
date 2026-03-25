# Patrones NFR — unit-backend

## Patrón: Hexagonal Architecture (Ports & Adapters)
**Aplica a**: Mantenibilidad, testabilidad
- Dominio puro sin imports de NestJS ni AWS SDK
- Puerto `IScoreRepository` desacopla dominio de DynamoDB
- Tests de dominio y aplicación usan mocks del repositorio

## Patrón: Repository Pattern
**Aplica a**: Mantenibilidad, testabilidad
- `DynamoDbScoreRepository` implementa `IScoreRepository`
- El dominio nunca conoce DynamoDB directamente

## Patrón: DTO Validation at Boundary
**Aplica a**: Seguridad, robustez
- `class-validator` valida en el controller (capa de infraestructura)
- El dominio recibe datos ya validados en formato primitivo

## Patrón: Structured Logging
**Aplica a**: Observabilidad
- Todos los logs en JSON con campos: `level`, `message`, `timestamp`, `requestId`
- CloudWatc
h los indexa automáticamente

## Patrón: Stateless Lambda
**Aplica a**: Escalabilidad
- Sin estado en memoria entre invocaciones
- Toda la persistencia en DynamoDB
- Cold start minimizado: bundle pequeño, sin inicialización pesada
