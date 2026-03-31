# Bomberman 3D - Monorepo

Monorepo del proyecto Bomberman 3D que contiene el backend y frontend del juego.

## Estructura del Proyecto

```
bomberman-3d/
├── unit-backend/    # API Backend (NestJS + AWS Lambda)
└── unit-frontend/   # Aplicación Frontend (React + Vite + Three.js)
```

## 📦 Proyectos

### Backend (`unit-backend/`)

API serverless construida con NestJS y desplegada en AWS Lambda usando AWS CDK.

**Tecnologías:**
- NestJS
- TypeScript
- AWS Lambda
- DynamoDB
- AWS CDK
- Jest (testing)
- Cucumber (BDD tests)

**Arquitectura:**
- Hexagonal/Clean Architecture
- Domain-Driven Design
- Ports & Adapters

**Comandos:**
```bash
cd unit-backend
npm install
npm run test                # Tests unitarios
npm run test:integration    # Tests de integración (BDD)
npm run build              # Compilar
npm run deploy             # Desplegar a AWS
```

### Frontend (`unit-frontend/`)

Aplicación de juego Bomberman en 3D construida con React y Three.js.

**Tecnologías:**
- React
- TypeScript
- Vite
- Three.js
- Zustand (state management)
- Vitest (testing)
- SCSS

**Características:**
- Renderizado 3D con Three.js
- Sistema de puntuación
- Rankings
- Power-ups
- Efectos de sonido

**Comandos:**
```bash
cd unit-frontend
npm install
npm run dev        # Servidor de desarrollo
npm run build      # Compilar para producción
npm run test       # Tests
npm run preview    # Preview de producción
```

## 🚀 Inicio Rápido

### Requisitos Previos

- Node.js (v18 o superior)
- npm o yarn
- AWS CLI configurado (para backend)
- Cuenta de AWS (para backend)

### Instalación

1. **Clonar el repositorio:**
```bash
git clone <repository-url>
cd bomberman-3d
```

2. **Instalar dependencias del backend:**
```bash
cd unit-backend
npm install
```

3. **Instalar dependencias del frontend:**
```bash
cd ../unit-frontend
npm install
```

### Desarrollo Local

**Terminal 1 - Backend:**
```bash
cd unit-backend
npm run start:dev
```

**Terminal 2 - Frontend:**
```bash
cd unit-frontend
npm run dev
```

## 🧪 Testing

### Backend
```bash
cd unit-backend
npm run test                # Tests unitarios
npm run test:integration    # Tests BDD con Cucumber
npm run test:cov           # Coverage
```

### Frontend
```bash
cd unit-frontend
npm run test               # Tests con Vitest
```

## 📝 Estructura de Carpetas

### Backend
```
unit-backend/
├── src/
│   ├── application/       # Casos de uso
│   ├── domain/           # Entidades del dominio
│   ├── infrastructure/   # Implementaciones (controllers, repositories)
│   └── ports/            # Interfaces
├── test/
│   ├── unit/             # Tests unitarios
│   └── integration/      # Tests BDD
└── cdk/                  # Infraestructura AWS CDK
```

### Frontend
```
unit-frontend/
├── src/
│   ├── game/             # Lógica del juego
│   │   ├── managers/     # Gestores (bombas, power-ups, niveles)
│   │   ├── renderer/     # Renderizado 3D
│   │   └── audio/        # Sistema de sonido
│   ├── ui/               # Componentes React
│   │   ├── screens/      # Pantallas del juego
│   │   └── hud/          # HUD del juego
│   ├── services/         # Clientes API
│   ├── store/            # Estado global
│   └── types/            # Definiciones TypeScript
```

## 🚢 Despliegue

### Backend
```bash
cd unit-backend
npm run build
npm run deploy
```

### Frontend
```bash
cd unit-frontend
npm run build
# Los archivos estarán en dist/
```

## 📄 Licencia

Copyright © Bomberman 3D

---

Desarrollado con ❤️
