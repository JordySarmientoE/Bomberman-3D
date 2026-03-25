# Patrones NFR — unit-frontend

## Patrón: Scene-based State Machine
**Aplica a**: Rendimiento, mantenibilidad
- Cada pantalla del juego es una Phaser.Scene independiente
- Las transiciones son explícitas y controladas por SceneManager

## Patrón: Observer / Event Bus (Phaser ↔ React)
**Aplica a**: Desacoplamiento, rendimiento
- GameManager emite eventos al store Zustand
- React suscribe al store sin polling activo
- Evita re-renders innecesarios en el HUD

## Patrón: Object Pool (Bombas y Explosiones)
**Aplica a**: Rendimiento (60 FPS)
- Phaser.GameObjects.Group para reutilizar sprites de bombas y explosiones
- Evita garbage collection frecuente durante el loop

## Patrón: Fire-and-Forget para API calls
**Aplica a**: Rendimiento
- POST /scores se lanza sin await en el loop del juego
- Errores de red se loguean pero no interrumpen la experiencia
