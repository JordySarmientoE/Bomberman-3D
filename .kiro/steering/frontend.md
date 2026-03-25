---
inclusion: fileMatch
fileMatchPattern: ['**/*.tsx', '**/*.ts', '**/*.scss', 'vite.config.*', 'vitest.config.*']
---

# Convenciones de Frontend

## Stack tecnológico

- Framework: React con Vite como bundler y servidor de desarrollo
- Pruebas: Vitest (unitarias e integración)
- Estilos: SCSS (no usar CSS plano ni CSS-in-JS)

## Estructura de componentes

- Un componente por archivo, nombrado en PascalCase (ej. `UserCard.tsx`)
- Archivos de estilos colocados junto al componente: `UserCard.scss`
- Hooks personalizados en carpeta `hooks/`, prefijados con `use` (ej. `useAuth.ts`)

## Estilos con SCSS

- Usar variables SCSS para colores, tipografía y espaciado
- Preferir clases BEM para nomenclatura de selectores
- Evitar estilos inline en JSX salvo casos excepcionales justificados

## Pruebas con Vitest

- Cobertura mínima requerida: **60%**
- Archivos de prueba junto al código fuente con sufijo `.test.tsx` o `.test.ts`
- Usar `@testing-library/react` para pruebas de componentes
- Ejecutar pruebas en modo single-run (sin watch) con `vitest --run`

## Convenciones de código

- TypeScript estricto (`strict: true` en `tsconfig.json`)
- Preferir componentes funcionales con hooks sobre componentes de clase
- Exportaciones nombradas por defecto para componentes; exportaciones nombradas para utilidades
