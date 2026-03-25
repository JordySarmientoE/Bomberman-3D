# Dependencias entre Unidades de Trabajo

## Matriz de Dependencias

| Unidad | Depende de | Es requerida por |
|---|---|---|
| unit-backend | — (independiente) | unit-frontend |
| unit-frontend | unit-backend (API REST) | — |

## Tipo de Dependencia

| Dependencia | Tipo | Descripción |
|---|---|---|
| unit-frontend → unit-backend | Runtime (HTTP) | El frontend llama a la API REST del backend para guardar y leer puntuaciones |

## Contrato de Integración

```
Base URL: https://{api-gateway-id}.execute-api.{region}.amazonaws.com/{stage}

POST /scores
  Request:  { "alias": string, "points": number, "level": number }
  Response: 201 Created

GET /scores/ranking?limit=10
  Response: [{ "alias": string, "points": number, "level": number, "timestamp": string, "position": number }]
```

## Estrategia de Desacoplamiento

- unit-frontend usa `ScoreApiClient` con la URL del backend como variable de entorno (`VITE_API_URL`)
- Durante desarrollo de unit-frontend, se puede usar un mock server (MSW o json-server) hasta que unit-backend esté desplegado
- El contrato de API es la única interfaz entre unidades — no hay dependencias de código compartido

## Secuencia de Despliegue

```
1. cdk deploy (unit-backend)  -->  obtener API Gateway URL
2. vite build (unit-frontend) con VITE_API_URL configurada
3. Desplegar frontend (S3 + CloudFront o similar)
```
