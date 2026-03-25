# Plan de Generación de Código — unit-backend

## Contexto
- **Unidad**: unit-backend
- **Ubicación**: `unit-backend/` en la raíz del workspace
- **Requisitos cubiertos**: RF-06 (puntuaciones y ranking), RNF-03 (hexagonal + CDK), RNF-04 (80% cobertura)

---

## Pasos

- [x] Paso 1: Estructura del proyecto
- [x] Paso 2: Configuración (package.json, tsconfig, jest, nest-cli)
- [x] Paso 3: Dominio — entidad Score + validaciones
- [x] Paso 4: Puerto — IScoreRepository
- [x] Paso 5: Aplicación — SaveScoreUseCase
- [x] Paso 6: Aplicación — GetRankingUseCase
- [x] Paso 7: Infraestructura — DynamoDbScoreRepository
- [x] Paso 8: Infraestructura — ScoreController (NestJS)
- [x] Paso 9: Infraestructura — AppModule + Lambda handler
- [x] Paso 10: CDK Stack
- [x] Paso 11: Tests unitarios (Jest) — dominio y aplicación
- [x] Paso 12: Tests BDD (Cucumber) — feature files + step definitions
