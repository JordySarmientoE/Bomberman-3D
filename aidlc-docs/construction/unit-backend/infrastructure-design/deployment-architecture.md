# Arquitectura de Despliegue — unit-backend

```
Internet
    |
    v
[API Gateway REST]
    |-- POST /scores  -->  [Lambda: NestJS handler]  -->  [DynamoDB: bomberman-scores]
    |-- GET  /scores  -->  [Lambda: NestJS handler]  -->  [DynamoDB: bomberman-scores (GSI)]
```

## Flujo de despliegue

```
1. npm run build          # Compila TypeScript a dist/
2. cdk synth              # Genera CloudFormation template
3. cdk deploy             # Despliega stack en AWS
4. Output: API Gateway URL (se configura en unit-frontend como VITE_API_URL)
```

## Entornos

| Variable | Dev | Prod |
|---|---|---|
| `DYNAMODB_TABLE_NAME` | `bomberman-scores-dev` | `bomberman-scores` |
| CDK context `env` | `dev` | `prod` |

## Notas
- El bundle de Lambda se genera con `esbuild` o `tsc` + empaquetado manual
- No se usa Lambda Layer para este prototipo (bundle único)
- CloudWatch Logs habilitado automáticamente por Lambda
