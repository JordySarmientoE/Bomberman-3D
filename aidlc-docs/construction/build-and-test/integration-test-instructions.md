# Instrucciones de Pruebas de Integración

## Escenario 1: unit-frontend → unit-backend (API de puntuaciones)

**Descripción**: Verificar que el frontend puede guardar y leer puntuaciones del backend desplegado.

**Setup**:
```bash
# 1. Desplegar unit-backend
cd unit-backend && npx cdk deploy
# Anotar la ApiUrl del output

# 2. Configurar frontend con la URL real
export VITE_API_URL=https://{api-gateway-url}
```

**Pasos de prueba manual**:
1. Abrir el juego en el navegador (`npm run dev` en unit-frontend)
2. Completar una partida
3. Verificar que la puntuación aparece en la pantalla de Ranking
4. Verificar en DynamoDB que el registro fue creado

**Prueba automatizada (Cucumber — ya incluida en unit-backend)**:
Los tests BDD en `test/integration/features/scores.feature` usan un repositorio in-memory y cubren los flujos principales sin necesidad de AWS.

---

## Escenario 2: Validación de contrato de API

**Descripción**: Verificar que el contrato entre frontend y backend es consistente.

```bash
# Verificar endpoints manualmente con curl
curl -X POST https://{api-url}/scores \
  -H "Content-Type: application/json" \
  -d '{"alias":"TestPlayer","points":500,"level":3}'
# Esperado: 201 Created

curl https://{api-url}/scores/ranking?limit=5
# Esperado: array JSON con entradas de ranking
```
