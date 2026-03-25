# Decisiones de Stack Tecnológico — unit-backend

| Decisión | Elección | Razón |
|---|---|---|
| Runtime | Node.js 24 | Definido en steering |
| Lenguaje | TypeScript strict | Definido en steering |
| Framework | NestJS | Definido en steering; DI, validación, modularidad |
| Infraestructura | AWS CDK (TypeScript) | Definido en steering; IaC tipado |
| Compute | AWS Lambda | Serverless, escala automática, sin servidor |
| API | AWS API Gateway REST | Integración nativa con Lambda |
| Base de datos | DynamoDB on-demand | Sin servidor, escala automática, baja latencia |
| AWS SDK | @aws-sdk/client-dynamodb v3 | Modular, tree-shakeable, menor bundle |
| Validación | class-validator + class-transformer | Integración nativa con NestJS |
| Testing unitario | Jest | Definido en steering |
| Testing BDD | Cucumber (cucumber-js) | Definido en steering |
| Cobertura | 80% mínimo | Definido en steering |
| Lambda adapter | @vendia/serverless-express | Adapta NestJS HTTP a Lambda handler |
| Logs | console.log JSON estructurado | Simple, CloudWatch lo captura |
