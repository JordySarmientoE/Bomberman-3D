# Plan de Ejecución — Juego tipo Bomberman

## Resumen de Análisis

### Evaluación de Impacto
- **Cambios orientados al usuario**: Sí — juego completo con UI, mecánicas y pantallas
- **Cambios estructurales**: Sí — sistema nuevo con dos capas (frontend juego + backend serverless)
- **Cambios en modelo de datos**: Sí — esquema de puntuaciones en DynamoDB
- **Cambios en API**: Sí — endpoints REST para guardar/leer puntuaciones y ranking
- **Impacto NFR**: Sí — rendimiento (60 FPS), arquitectura hexagonal, cobertura de pruebas

### Evaluación de Riesgo
- **Nivel de riesgo**: Medio-Alto
- **Complejidad de rollback**: Moderada (infraestructura CDK + lógica de juego)
- **Complejidad de pruebas**: Alta (lógica de juego, IA, colisiones, integración backend)

---

## Visualización del Workflow

```
INCEPTION PHASE
+---------------------------+
| Workspace Detection  [OK] |
| Reverse Engineering [SKIP]|
| Requirements Analysis[OK] |
| User Stories        [SKIP]|
| Workflow Planning    [OK] |
| Application Design  [RUN] |
| Units Generation    [RUN] |
+---------------------------+
            |
CONSTRUCTION PHASE (por unidad)
+---------------------------+
| Functional Design   [RUN] |
| NFR Requirements    [RUN] |
| NFR Design          [RUN] |
| Infrastructure Design[RUN]|
| Code Generation     [RUN] |
+---------------------------+
            |
+---------------------------+
| Build and Test      [RUN] |
+---------------------------+
            |
OPERATIONS PHASE
+---------------------------+
| Operations     [PLACEHOLDER]|
+---------------------------+
```

---

## Etapas a Ejecutar

### FASE INCEPTION

- [x] Workspace Detection — COMPLETADO
- [x] Reverse Engineering — OMITIDO (proyecto Greenfield)
- [x] Requirements Analysis — COMPLETADO
- [ ] User Stories — OMITIDO
  - Rationale: El alcance del juego está bien definido en requisitos; no hay múltiples personas de negocio ni necesidad de criterios de aceptación formales por historia
- [x] Workflow Planning — EN PROGRESO
- [ ] Application Design — EJECUTAR
  - Rationale: Sistema nuevo con dos componentes principales (motor de juego frontend + backend serverless). Necesita definición de componentes, interfaces y responsabilidades antes de codificar
- [ ] Units Generation — EJECUTAR
  - Rationale: El sistema se descompone en al menos 2 unidades independientes (frontend/juego y backend/API), cada una con su propio ciclo de diseño y generación de código

### FASE CONSTRUCTION (por unidad)

- [ ] Functional Design — EJECUTAR (por unidad)
  - Rationale: Lógica de juego compleja (colisiones, IA, power-ups, niveles), modelos de datos de puntuaciones y reglas de negocio que requieren diseño detallado
- [ ] NFR Requirements — EJECUTAR (por unidad)
  - Rationale: Requisitos de rendimiento (60 FPS), arquitectura hexagonal en backend, selección de patrones de IA y estrategia de pruebas
- [ ] NFR Design — EJECUTAR (por unidad)
  - Rationale: NFR Requirements será ejecutado; los patrones deben incorporarse al diseño
- [ ] Infrastructure Design — EJECUTAR (unidad backend)
  - Rationale: Backend serverless con Lambda + API Gateway + DynamoDB requiere diseño de infraestructura AWS; para el frontend es N/A (hosting estático)
- [ ] Code Generation — EJECUTAR (siempre, por unidad)
- [ ] Build and Test — EJECUTAR (siempre)

### FASE OPERATIONS
- [ ] Operations — PLACEHOLDER

---

## Unidades de Trabajo Propuestas

| Unidad | Descripción | Tecnología |
|---|---|---|
| **unit-frontend** | Motor de juego, UI, mecánicas, IA, niveles | Phaser.js + React + Vite + SCSS |
| **unit-backend** | API de puntuaciones, ranking, infraestructura CDK | NestJS + AWS CDK + DynamoDB |

---

## Criterios de Éxito

- Partida completa jugable en navegador (inicio → niveles → fin)
- Puntuaciones guardadas y ranking visible
- 60 FPS estables en hardware de gama media
- Cobertura: ≥60% frontend, ≥80% backend
- Infraestructura desplegable con `cdk deploy`
