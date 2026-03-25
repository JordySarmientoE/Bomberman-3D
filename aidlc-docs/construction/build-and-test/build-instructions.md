# Instrucciones de Build

## Prerrequisitos
- Node.js 24
- npm 10+
- AWS CLI configurado (para despliegue del backend)
- Cuenta AWS con permisos CDK

---

## unit-backend

```bash
cd unit-backend
npm install
npm run build        # tsc → genera dist/
```

**Artefactos generados**: `unit-backend/dist/`

### Despliegue CDK
```bash
cd unit-backend
npx cdk synth        # genera CloudFormation template
npx cdk deploy       # despliega en AWS
# Output: ApiUrl = https://{id}.execute-api.{region}.amazonaws.com/prod/
```

---

## unit-frontend

```bash
cd unit-frontend
npm install
VITE_API_URL=https://{tu-api-gateway-url} npm run build
```

**Artefactos generados**: `unit-frontend/dist/`

El contenido de `dist/` puede desplegarse en S3 + CloudFront o cualquier hosting estático.

---

## Orden recomendado

1. Build y deploy `unit-backend` → obtener API URL
2. Build `unit-frontend` con la API URL como variable de entorno
3. Desplegar `unit-frontend/dist/` en hosting estático
