# Decisiones de Stack — unit-frontend

| Decisión | Elección | Razón |
|---|---|---|
| Motor de juego | Phaser.js 3 | Framework 2D web maduro, Canvas/WebGL, gestión de escenas |
| UI framework | React 18 + Vite | Definido en steering |
| Estilos | SCSS | Definido en steering |
| Estado compartido | Zustand | Ligero, sin boilerplate, compatible con Phaser |
| Testing | Vitest + @testing-library/react | Definido en steering |
| Cobertura | 60% mínimo | Definido en steering |
| HTTP client | fetch nativo | Sin dependencias extra para llamadas simples |
| TypeScript | strict | Definido en steering |
