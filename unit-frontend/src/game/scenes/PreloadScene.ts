import Phaser from 'phaser'

const T = 48

export class PreloadScene extends Phaser.Scene {
  constructor() { super({ key: 'PreloadScene' }) }

  create() {
    this.makeFloor()
    this.makeWall()
    this.makeDestructible()
    this.makePlayer('player1', 0x3b82f6, 0x1d4ed8)
    this.makePlayer('player2', 0xec4899, 0x9d174d)
    this.makeEnemy()
    this.makeBomb()
    this.makeExplosion()
    this.makePowerup('pu_range',  0xdc2626, 'star')
    this.makePowerup('pu_count',  0x7c3aed, 'plus')
    this.makePowerup('pu_speed',  0x0891b2, 'lightning')
    this.makePowerup('pu_shield', 0x059669, 'shield')

    const config = this.game.registry.get('gameConfig')
    this.scene.start('GameScene', config)
  }

  private gfx(): Phaser.GameObjects.Graphics {
    return this.add.graphics()
  }

  private snapshot(key: string, draw: (g: Phaser.GameObjects.Graphics) => void) {
    const g = this.gfx()
    draw(g)
    g.generateTexture(key, T, T)
    g.destroy()
  }

  private makeFloor() {
    this.snapshot('floor', g => {
      g.fillStyle(0x16213e)
      g.fillRect(0, 0, T, T)
      g.lineStyle(1, 0x1f2d4a, 1)
      g.strokeRect(0, 0, T, T)
    })
  }

  private makeWall() {
    this.snapshot('wall', g => {
      // Base gris
      g.fillStyle(0x4b5563)
      g.fillRect(0, 0, T, T)
      // Filas de ladrillo
      g.fillStyle(0x374151)
      g.fillRect(0, 0, T, 2)
      g.fillRect(0, 16, T, 2)
      g.fillRect(0, 32, T, 2)
      g.fillRect(0, T - 2, T, 2)
      // Columnas alternadas fila 1
      g.fillRect(24, 2, 2, 14)
      // Columnas alternadas fila 2
      g.fillRect(12, 18, 2, 14)
      g.fillRect(36, 18, 2, 14)
      // Columnas alternadas fila 3
      g.fillRect(24, 34, 2, 14)
      // Borde oscuro
      g.lineStyle(2, 0x1f2937, 1)
      g.strokeRect(1, 1, T - 2, T - 2)
    })
  }

  private makeDestructible() {
    this.snapshot('destructible', g => {
      // Caja madera
      g.fillStyle(0xd97706)
      g.fillRect(0, 0, T, T)
      // Tablones
      g.fillStyle(0x92400e)
      g.fillRect(0, T / 2 - 1, T, 2)
      g.fillRect(T / 2 - 1, 0, 2, T)
      // Esquinas
      g.fillStyle(0x78350f)
      g.fillRect(0, 0, 6, 6)
      g.fillRect(T - 6, 0, 6, 6)
      g.fillRect(0, T - 6, 6, 6)
      g.fillRect(T - 6, T - 6, 6, 6)
      // Borde
      g.lineStyle(3, 0x451a03, 1)
      g.strokeRect(1, 1, T - 2, T - 2)
    })
  }

  private makePlayer(key: string, bodyColor: number, darkColor: number) {
    this.snapshot(key, g => {
      const cx = T / 2, cy = T / 2

      // Sombra
      g.fillStyle(0x000000, 0.3)
      g.fillEllipse(cx, cy + 18, 28, 8)

      // Cuerpo
      g.fillStyle(bodyColor)
      g.fillRoundedRect(cx - 12, cy - 4, 24, 20, 5)

      // Cabeza
      g.fillStyle(0xfde68a)
      g.fillCircle(cx, cy - 10, 12)

      // Casco
      g.fillStyle(darkColor)
      g.fillRect(cx - 12, cy - 22, 24, 14)
      g.fillCircle(cx, cy - 22, 12)

      // Ojos blancos
      g.fillStyle(0xffffff)
      g.fillCircle(cx - 4, cy - 10, 3)
      g.fillCircle(cx + 4, cy - 10, 3)

      // Pupilas
      g.fillStyle(0x1e293b)
      g.fillCircle(cx - 3, cy - 10, 1.5)
      g.fillCircle(cx + 5, cy - 10, 1.5)
    })
  }

  private makeEnemy() {
    this.snapshot('enemy', g => {
      const cx = T / 2, cy = T / 2

      // Sombra
      g.fillStyle(0x000000, 0.3)
      g.fillEllipse(cx, cy + 18, 28, 8)

      // Cuerpo fantasma
      g.fillStyle(0xef4444)
      g.fillCircle(cx, cy - 4, 14)
      g.fillRect(cx - 14, cy - 4, 28, 18)

      // Ondas base
      g.fillStyle(0x16213e)
      g.fillCircle(cx - 10, cy + 14, 5)
      g.fillCircle(cx, cy + 14, 5)
      g.fillCircle(cx + 10, cy + 14, 5)

      // Ojos blancos
      g.fillStyle(0xffffff)
      g.fillCircle(cx - 5, cy - 6, 5)
      g.fillCircle(cx + 5, cy - 6, 5)

      // Pupilas
      g.fillStyle(0x1e293b)
      g.fillCircle(cx - 4, cy - 6, 2.5)
      g.fillCircle(cx + 6, cy - 6, 2.5)

      // Boca
      g.fillStyle(0x7f1d1d)
      g.fillRect(cx - 5, cy + 3, 10, 3)
    })
  }

  private makeBomb() {
    this.snapshot('bomb', g => {
      const cx = T / 2, cy = T / 2 + 3

      // Sombra
      g.fillStyle(0x000000, 0.4)
      g.fillEllipse(cx, cy + 13, 24, 7)

      // Cuerpo
      g.fillStyle(0x111827)
      g.fillCircle(cx, cy, 14)

      // Brillo
      g.fillStyle(0xffffff, 0.15)
      g.fillCircle(cx - 5, cy - 5, 5)

      // Mecha (línea gruesa)
      g.lineStyle(3, 0x78350f, 1)
      g.beginPath()
      g.moveTo(cx + 8, cy - 12)
      g.lineTo(cx + 12, cy - 20)
      g.strokePath()

      // Chispa
      g.fillStyle(0xfbbf24)
      g.fillCircle(cx + 12, cy - 20, 4)
      g.fillStyle(0xfef3c7)
      g.fillCircle(cx + 12, cy - 20, 2)
    })
  }

  private makeExplosion() {
    this.snapshot('explosion_center', g => {
      const cx = T / 2, cy = T / 2
      g.fillStyle(0xfef3c7, 0.9)
      g.fillCircle(cx, cy, T / 2)
      g.fillStyle(0xfbbf24, 0.9)
      g.fillCircle(cx, cy, T / 2 - 6)
      g.fillStyle(0xf97316, 0.9)
      g.fillCircle(cx, cy, T / 2 - 14)
      g.fillStyle(0xffffff, 1)
      g.fillCircle(cx, cy, 8)
    })
  }

  private makePowerup(key: string, color: number, shape: 'star' | 'lightning' | 'shield' | 'plus') {
    this.snapshot(key, g => {
      const cx = T / 2, cy = T / 2

      // Fondo redondeado
      g.fillStyle(color)
      g.fillRoundedRect(4, 4, T - 8, T - 8, 8)

      // Brillo superior
      g.fillStyle(0xffffff, 0.3)
      g.fillRoundedRect(6, 6, T - 12, 10, 4)

      // Borde
      g.lineStyle(2, 0xffffff, 0.6)
      g.strokeRoundedRect(4, 4, T - 8, T - 8, 8)

      // Símbolo blanco según tipo
      g.fillStyle(0xffffff, 1)
      g.lineStyle(3, 0xffffff, 1)

      if (shape === 'plus') {
        // Cruz = más bombas
        g.fillRect(cx - 3, cy - 10, 6, 20)
        g.fillRect(cx - 10, cy - 3, 20, 6)
      } else if (shape === 'lightning') {
        // Rayo = velocidad
        g.fillTriangle(cx + 2, cy - 10, cx - 8, cy + 2, cx + 2, cy + 2)
        g.fillTriangle(cx - 2, cy - 2, cx + 8, cy - 2, cx - 2, cy + 10)
      } else if (shape === 'star') {
        // Estrella = rango de explosión
        g.fillRect(cx - 2, cy - 11, 4, 22)
        g.fillRect(cx - 11, cy - 2, 22, 4)
        // Diagonales
        g.lineStyle(4, 0xffffff, 1)
        g.beginPath(); g.moveTo(cx - 7, cy - 7); g.lineTo(cx + 7, cy + 7); g.strokePath()
        g.beginPath(); g.moveTo(cx + 7, cy - 7); g.lineTo(cx - 7, cy + 7); g.strokePath()
      } else if (shape === 'shield') {
        // Escudo
        g.beginPath()
        g.moveTo(cx, cy - 11)
        g.lineTo(cx + 10, cy - 6)
        g.lineTo(cx + 10, cy + 2)
        g.lineTo(cx, cy + 11)
        g.lineTo(cx - 10, cy + 2)
        g.lineTo(cx - 10, cy - 6)
        g.closePath()
        g.fillPath()
        g.fillStyle(color, 1)
        g.fillRect(cx - 5, cy - 5, 10, 10)
      }
    })
  }
}
