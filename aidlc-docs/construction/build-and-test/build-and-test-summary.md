# Resumen de Build y Test

## Estado del Build

| Unidad | Comando | Artefacto |
|---|---|---|
| unit-backend | `npm run build` | `dist/` |
| unit-backend CDK | `npx cdk deploy` | Stack AWS desplegado |
| unit-frontend | `npm run build` | `dist/` (assets estáticos) |

## Resumen de Pruebas

### Pruebas Unitarias

| Unidad | Framework | Cobertura mínima | Tests incluidos |
|---|---|---|---|
| unit-backend | Jest | 80% | score.entity, save-score, get-ranking |
| unit-backend BDD | Cucumber | — | 4 escenarios en scores.feature |
| unit-frontend | Vitest | 60% | bomb-manager, powerup-manager, score-api, UI screens |

### Pruebas de Integración
- Flujo completo frontend → backend via API REST
- Validación de contrato de API con curl

### Pruebas de Rendimiento
- Frontend: 60 FPS verificado con Chrome DevTools
- Backend: latencia < 500ms (POST), < 300ms (GET ranking)

### Pruebas de Contrato
- N/A (verificado manualmente con curl)

### Pruebas de Seguridad
- N/A (proyecto clasificado como prototipo)

## Estado General

| Categoría | Estado |
|---|---|
| Build backend | Listo para ejecutar |
| Build frontend | Listo para ejecutar |
| Tests unitarios | Implementados |
| Tests BDD | Implementados |
| Tests de integración | Instrucciones documentadas |
| Listo para Operations | Sí (despliegue manual vía CDK) |
