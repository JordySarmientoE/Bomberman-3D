# Instrucciones de Pruebas Unitarias

## unit-backend (Jest + Cucumber)

```bash
cd unit-backend
npm test                    # ejecuta Jest (modo single-run)
npm run test:cov            # con reporte de cobertura
```

**Cobertura mínima requerida**: 80% (líneas, ramas, funciones)

**Tests incluidos**:
- `test/unit/score.entity.spec.ts` — validaciones de dominio
- `test/unit/save-score.usecase.spec.ts` — caso de uso SaveScore
- `test/unit/get-ranking.usecase.spec.ts` — caso de uso GetRanking

**Tests BDD (Cucumber)**:
```bash
cd unit-backend
npx cucumber-js test/integration/features/*.feature \
  --require-module ts-node/register \
  --require test/integration/steps/**/*.ts
```

---

## unit-frontend (Vitest)

```bash
cd unit-frontend
npm test                    # vitest --run
npm run test:cov            # con cobertura
```

**Cobertura mínima requerida**: 60% (líneas, ramas, funciones)

**Tests incluidos**:
- `src/game/managers/bomb-manager.test.ts`
- `src/game/managers/powerup-manager.test.ts`
- `src/services/score-api.client.test.ts`
- `src/ui/screens/MainMenuScreen.test.tsx`
- `src/ui/screens/PlayerSetupScreen.test.tsx`
