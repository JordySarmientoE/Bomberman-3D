import * as THREE from 'three'
import { BlockType, PowerUpType } from '../../types/game.types'

const TILE = 1
const WALL_H = 1
const FLOOR_H = 0.1

const CAM_BACK_OFFSET = new THREE.Vector3(0, 3.2, -4.6)
const CAM_LOOK_AHEAD = 2.8
const CAM_LOOK_HEIGHT = 0.9

const MAT = {
  floor:        new THREE.MeshLambertMaterial({ color: 0x1e293b }),
  floorAlt:     new THREE.MeshLambertMaterial({ color: 0x172033 }),
  wall:         new THREE.MeshLambertMaterial({ color: 0x4b5563 }),
  wallTop:      new THREE.MeshLambertMaterial({ color: 0x6b7280 }),
  destructible: new THREE.MeshLambertMaterial({ color: 0xd97706 }),
  destructTop:  new THREE.MeshLambertMaterial({ color: 0xfbbf24 }),
  player1:      new THREE.MeshLambertMaterial({ color: 0x3b82f6 }),
  player1Dark:  new THREE.MeshLambertMaterial({ color: 0x1d4ed8 }),
  player2:      new THREE.MeshLambertMaterial({ color: 0xec4899 }),
  player2Dark:  new THREE.MeshLambertMaterial({ color: 0x9d174d }),
  enemy:        new THREE.MeshLambertMaterial({ color: 0xef4444 }),
  bomb:         new THREE.MeshLambertMaterial({ color: 0x111827 }),
  bombFuse:     new THREE.MeshLambertMaterial({ color: 0xfbbf24, emissive: 0xfbbf24, emissiveIntensity: 0.8 }),
  puRange:      new THREE.MeshLambertMaterial({ color: 0xdc2626, emissive: 0xdc2626, emissiveIntensity: 0.4 }),
  puCount:      new THREE.MeshLambertMaterial({ color: 0x7c3aed, emissive: 0x7c3aed, emissiveIntensity: 0.4 }),
  puSpeed:      new THREE.MeshLambertMaterial({ color: 0x0891b2, emissive: 0x0891b2, emissiveIntensity: 0.4 }),
}

const PU_MAT: Record<PowerUpType, THREE.MeshLambertMaterial> = {
  BOMB_RANGE: MAT.puRange,
  BOMB_COUNT: MAT.puCount,
  SPEED:      MAT.puSpeed,
}

export class ThreeRenderer {
  readonly scene: THREE.Scene
  readonly camera: THREE.PerspectiveCamera
  readonly renderer: THREE.WebGLRenderer

  // Tercera persona
  private playerPivot = new THREE.Object3D()   // sigue al jugador 1 lógicamente
  private camPos = new THREE.Vector3()          // posición suavizada de la cámara
  private camLook = new THREE.Vector3()         // punto de mira suavizado
  private facing = new THREE.Vector3(0, 0, 1)  // dirección de movimiento
  private cameraSnapBoost = 0

  private animFrame = 0
  private lastTime = 0
  private tileMeshes: THREE.Mesh[][] = []
  private entityMeshes: Map<string, THREE.Object3D> = new Map()
  private animCallbacks: Map<string, (delta: number) => void> = new Map()
  private pendingRemoval: string[] = []

  // Minimap
  private minimapCanvas: HTMLCanvasElement | null = null
  private minimapCtx: CanvasRenderingContext2D | null = null
  private minimapCols = 0
  private minimapRows = 0

  constructor(container: HTMLElement, _cols: number, _rows: number) {
    this.scene = new THREE.Scene()
    this.scene.background = new THREE.Color(0x0a0f1e)
    this.scene.fog = new THREE.FogExp2(0x0a0f1e, 0.055)

    // Cámara perspectiva — FOV más estrecho para look de RE
    this.camera = new THREE.PerspectiveCamera(60, container.clientWidth / container.clientHeight, 0.1, 80)
    this.camera.position.set(1, 3, -2)
    this.camera.lookAt(1, 0.5, 3)

    this.renderer = new THREE.WebGLRenderer({ antialias: true })
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    this.renderer.setSize(container.clientWidth, container.clientHeight)
    this.renderer.shadowMap.enabled = true
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap
    // Pantalla completa: el canvas ocupa todo el contenedor
    this.renderer.domElement.style.cssText = 'position:absolute;top:0;left:0;width:100%;height:100%;'
    container.appendChild(this.renderer.domElement)

    // Luces
    this.scene.add(new THREE.AmbientLight(0xffffff, 0.55))

    const sun = new THREE.DirectionalLight(0xfff4e0, 1.1)
    sun.position.set(8, 14, 6)
    sun.castShadow = true
    sun.shadow.mapSize.set(2048, 2048)
    sun.shadow.camera.near = 0.5
    sun.shadow.camera.far = 60
    sun.shadow.camera.left = -20
    sun.shadow.camera.right = 20
    sun.shadow.camera.top = 20
    sun.shadow.camera.bottom = -20
    this.scene.add(sun)

    this.scene.add(new THREE.HemisphereLight(0x4488ff, 0x223300, 0.35))

    window.addEventListener('resize', () => this.onResize(container))
  }

  private onResize(container: HTMLElement) {
    this.camera.aspect = container.clientWidth / container.clientHeight
    this.camera.updateProjectionMatrix()
    this.renderer.setSize(container.clientWidth, container.clientHeight)
  }

  // ─── Grid ───────────────────────────────────────────────────────────────────

  buildGrid(grid: BlockType[][], cols: number, rows: number) {
    this.tileMeshes.forEach(row => row.forEach(m => this.scene.remove(m)))
    this.tileMeshes = []
    for (let z = 0; z < rows; z++) {
      this.tileMeshes[z] = []
      for (let x = 0; x < cols; x++) {
        const mesh = this.createTileMesh(grid[z]![x]!, x, z)
        this.scene.add(mesh)
        this.tileMeshes[z]![x] = mesh
      }
    }
  }

  private createTileMesh(block: BlockType, x: number, z: number): THREE.Mesh {
    if (block === 'WALL') {
      const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(TILE * 0.96, WALL_H, TILE * 0.96),
        [MAT.wall, MAT.wall, MAT.wallTop, MAT.wall, MAT.wall, MAT.wall],
      )
      mesh.position.set(x, WALL_H / 2, z)
      mesh.castShadow = true; mesh.receiveShadow = true
      return mesh
    }
    if (block === 'DESTRUCTIBLE') {
      const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(TILE * 0.9, WALL_H * 0.85, TILE * 0.9),
        [MAT.destructible, MAT.destructible, MAT.destructTop, MAT.destructible, MAT.destructible, MAT.destructible],
      )
      mesh.position.set(x, WALL_H * 0.85 / 2, z)
      mesh.castShadow = true; mesh.receiveShadow = true
      return mesh
    }
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(TILE, FLOOR_H, TILE),
      (x + z) % 2 === 0 ? MAT.floor : MAT.floorAlt,
    )
    mesh.position.set(x, -FLOOR_H / 2, z)
    mesh.receiveShadow = true
    return mesh
  }

  updateTile(x: number, z: number, block: BlockType) {
    const old = this.tileMeshes[z]?.[x]
    if (old) this.scene.remove(old)
    const mesh = this.createTileMesh(block, x, z)
    this.scene.add(mesh)
    if (this.tileMeshes[z]) this.tileMeshes[z]![x] = mesh
  }

  clearDynamicEntities() {
    this.entityMeshes.forEach((obj) => this.scene.remove(obj))
    this.entityMeshes.clear()
    this.animCallbacks.clear()
    this.pendingRemoval = []
  }

  // ─── Jugadores ──────────────────────────────────────────────────────────────

  addPlayer(id: string, x: number, z: number, playerIndex: number) {
    const group = new THREE.Group()
    const bodyMat = playerIndex === 0 ? MAT.player1 : MAT.player2
    const darkMat = playerIndex === 0 ? MAT.player1Dark : MAT.player2Dark

    // Cuerpo
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 0.55, 10), bodyMat)
    body.position.y = 0.28; body.castShadow = true
    group.add(body)

    // Cabeza
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 10), bodyMat)
    head.position.y = 0.78; head.castShadow = true
    group.add(head)

    // Casco
    const helmet = new THREE.Mesh(
      new THREE.SphereGeometry(0.25, 10, 5, 0, Math.PI * 2, 0, Math.PI / 2), darkMat,
    )
    helmet.position.y = 0.78
    group.add(helmet)

    // Ojos
    const eyeMat = new THREE.MeshLambertMaterial({ color: 0xffffff })
    const pupilMat = new THREE.MeshLambertMaterial({ color: 0x111827 })
    for (const [ex, ez] of [[-0.1, 0.2], [0.1, 0.2]]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.055, 6, 6), eyeMat)
      eye.position.set(ex!, 0.8, ez!)
      group.add(eye)
      const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.03, 6, 6), pupilMat)
      pupil.position.set(ex!, 0.8, ez! + 0.04)
      group.add(pupil)
    }

    // Brazos
    const armMat = darkMat
    for (const side of [-1, 1]) {
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.4, 6), armMat)
      arm.position.set(side * 0.38, 0.35, 0)
      arm.rotation.z = side * 0.3
      arm.castShadow = true
      group.add(arm)
    }

    group.position.set(x, 0, z)
    this.scene.add(group)
    this.entityMeshes.set(id, group)

    // Pivot para cámara tercera persona (solo jugador 1)
    if (playerIndex === 0) {
      this.playerPivot.position.set(x, 0, z)
      this.scene.add(this.playerPivot)
      const initialPos = new THREE.Vector3(x, 0, z)
      this.camPos.copy(initialPos).add(CAM_BACK_OFFSET)
      this.camLook.set(x, CAM_LOOK_HEIGHT, z + CAM_LOOK_AHEAD)
    }

    // Animación idle: bob
    let t = Math.random() * Math.PI * 2
    this.animCallbacks.set(id, (delta) => {
      t += delta * 2.5
      group.position.y = Math.sin(t) * 0.03
    })
  }

  // ─── Cámara tercera persona ──────────────────────────────────────────────────

  updatePlayerCamera(x: number, z: number, dx: number, dz: number) {
    if (dx !== 0 || dz !== 0) {
      this.facing.set(dx, 0, dz).normalize()
      this.cameraSnapBoost = 1

      const p1 = this.entityMeshes.get('player1')
      if (p1) {
        const angle = Math.atan2(dx, dz)
        p1.rotation.y = angle
      }
    }
    this.applyCameraPose(x, z)
  }

  private applyCameraPose(x: number, z: number) {
    this.playerPivot.position.set(x, 0, z)
    const angle = Math.atan2(this.facing.x, this.facing.z)
    const rotatedOffset = CAM_BACK_OFFSET.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), angle)
    const idealPos = new THREE.Vector3(x, 0, z).add(rotatedOffset)
    const idealLook = new THREE.Vector3(
      x + this.facing.x * CAM_LOOK_AHEAD,
      CAM_LOOK_HEIGHT,
      z + this.facing.z * CAM_LOOK_AHEAD,
    )
    const followLerp = this.cameraSnapBoost > 0 ? 0.45 : 0.22

    this.camPos.lerp(idealPos, followLerp)
    this.camLook.lerp(idealLook, followLerp)
    this.cameraSnapBoost = Math.max(0, this.cameraSnapBoost - 0.12)

    this.camera.position.copy(this.camPos)
    this.camera.lookAt(this.camLook)
  }

  // ─── Movimiento suave ────────────────────────────────────────────────────────

  moveEntitySmooth(id: string, x: number, z: number, speed = 14) {
    const obj = this.entityMeshes.get(id)
    if (!obj) return
    obj.userData['targetX'] = x
    obj.userData['targetZ'] = z
    obj.userData['smoothSpeed'] = speed
    if (!this.animCallbacks.has(`smooth_${id}`)) {
      this.animCallbacks.set(`smooth_${id}`, (delta) => {
        const o = this.entityMeshes.get(id)
        if (!o) { this.animCallbacks.delete(`smooth_${id}`); return }
        const tx = (o.userData['targetX'] as number) ?? o.position.x
        const tz = (o.userData['targetZ'] as number) ?? o.position.z
        const t = Math.min(((o.userData['smoothSpeed'] as number) ?? 14) * delta, 1)
        o.position.x += (tx - o.position.x) * t
        o.position.z += (tz - o.position.z) * t
      })
    }
  }

  // ─── Minimap ─────────────────────────────────────────────────────────────────

  initMinimap(container: HTMLElement, cols: number, rows: number) {
    this.minimapCols = cols
    this.minimapRows = rows
    if (this.minimapCanvas) this.minimapCanvas.remove()

    const S = 7
    const canvas = document.createElement('canvas')
    canvas.width = cols * S
    canvas.height = rows * S
    // Superpuesto sobre el canvas 3D, esquina inferior derecha
    canvas.style.cssText = `
      position:absolute;bottom:70px;right:16px;
      border:2px solid rgba(255,255,255,0.3);border-radius:6px;
      background:rgba(0,0,0,0.6);image-rendering:pixelated;
      z-index:100;pointer-events:none;
    `
    container.appendChild(canvas)
    this.minimapCanvas = canvas
    this.minimapCtx = canvas.getContext('2d')
  }

  updateMinimap(
    grid: BlockType[][],
    entities: { id: string; x: number; z: number; type: 'player1' | 'player2' | 'enemy' | 'bomb' }[],
  ) {
    const ctx = this.minimapCtx
    const canvas = this.minimapCanvas
    if (!ctx || !canvas) return
    const S = 7
    ctx.clearRect(0, 0, canvas.width, canvas.height)

    // Tiles
    for (let z = 0; z < this.minimapRows; z++) {
      for (let x = 0; x < this.minimapCols; x++) {
        const b = grid[z]?.[x]
        ctx.fillStyle = b === 'WALL' ? '#4b5563'
          : b === 'DESTRUCTIBLE' ? '#d97706'
          : b === 'POWERUP' ? '#7c3aed'
          : (x + z) % 2 === 0 ? '#1e293b' : '#172033'
        ctx.fillRect(x * S, z * S, S, S)
      }
    }

    // Entidades
    for (const e of entities) {
      ctx.fillStyle = e.type === 'player1' ? '#3b82f6'
        : e.type === 'player2' ? '#ec4899'
        : e.type === 'enemy' ? '#ef4444'
        : '#fbbf24'
      const px = e.x * S + S / 2
      const pz = e.z * S + S / 2
      const r = e.type === 'bomb' ? 2 : 3.5
      ctx.beginPath(); ctx.arc(px, pz, r, 0, Math.PI * 2); ctx.fill()

      if (e.type === 'player1') {
        // Anillo blanco
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5
        ctx.beginPath(); ctx.arc(px, pz, r + 2, 0, Math.PI * 2); ctx.stroke()
        // Flecha de dirección de movimiento
        const fx = this.facing.x, fz = this.facing.z
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 2
        ctx.beginPath()
        ctx.moveTo(px, pz)
        ctx.lineTo(px + fx * 8, pz + fz * 8)
        ctx.stroke()
        // Punta de flecha
        const angle = Math.atan2(fz, fx)
        ctx.beginPath()
        ctx.moveTo(px + fx * 8, pz + fz * 8)
        ctx.lineTo(px + fx * 8 - Math.cos(angle - 0.5) * 4, pz + fz * 8 - Math.sin(angle - 0.5) * 4)
        ctx.lineTo(px + fx * 8 - Math.cos(angle + 0.5) * 4, pz + fz * 8 - Math.sin(angle + 0.5) * 4)
        ctx.closePath(); ctx.fillStyle = '#fff'; ctx.fill()
      }
    }
  }

  destroyMinimap() {
    this.minimapCanvas?.remove()
    this.minimapCanvas = null
    this.minimapCtx = null
  }

  // ─── Enemigos ───────────────────────────────────────────────────────────────

  addEnemy(id: string, x: number, z: number) {
    const group = new THREE.Group()

    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.3, 0.35, 4, 10), MAT.enemy)
    body.position.y = 0.5; body.castShadow = true
    group.add(body)

    const eyeMat = new THREE.MeshLambertMaterial({ color: 0xffffff })
    const pupilMat = new THREE.MeshLambertMaterial({ color: 0x1e293b })
    for (const [ex, side] of [[-0.12, 0], [0.12, 1]] as [number, number][]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), eyeMat)
      eye.position.set(ex, 0.65, 0.25)
      group.add(eye)
      const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.045, 6, 6), pupilMat)
      pupil.position.set(side === 0 ? -0.11 : 0.13, 0.65, 0.3)
      group.add(pupil)
    }

    group.position.set(x, 0, z)
    this.scene.add(group)
    this.entityMeshes.set(id, group)

    let t = Math.random() * Math.PI * 2
    this.animCallbacks.set(id, (delta) => {
      t += delta * 2
      group.position.y = Math.sin(t) * 0.07
      group.rotation.y += delta * 0.6
    })
  }

  // ─── Bombas ─────────────────────────────────────────────────────────────────

  addBomb(id: string, x: number, z: number) {
    const group = new THREE.Group()

    const body = new THREE.Mesh(new THREE.SphereGeometry(0.3, 12, 12), MAT.bomb)
    body.castShadow = true
    group.add(body)

    const fuse = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.32, 6), MAT.bombFuse)
    fuse.position.set(0.12, 0.38, 0); fuse.rotation.z = -0.4
    group.add(fuse)

    const sparkMat = new THREE.MeshLambertMaterial({ color: 0xfef3c7, emissive: 0xfef3c7, emissiveIntensity: 1 })
    const spark = new THREE.Mesh(new THREE.SphereGeometry(0.08, 6, 6), sparkMat)
    spark.position.set(0.22, 0.52, 0)
    group.add(spark)

    const light = new THREE.PointLight(0xff6600, 1.5, 3)
    light.position.set(0, 0.3, 0)
    group.add(light)

    group.position.set(x, 0.3, z)
    this.scene.add(group)
    this.entityMeshes.set(id, group)

    let t = 0
    this.animCallbacks.set(id, (delta) => {
      t += delta * 8
      const s = 1 + Math.sin(t) * 0.1
      group.scale.set(s, s, s)
      sparkMat.emissiveIntensity = 0.5 + Math.abs(Math.sin(t)) * 0.9
      light.intensity = 1 + Math.abs(Math.sin(t)) * 1.8
    })
  }

  // ─── Power-ups ──────────────────────────────────────────────────────────────

  addPowerUp(id: string, x: number, z: number, type: PowerUpType) {
    const group = new THREE.Group()
    const mat = PU_MAT[type]

    const base = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.12, 0.65), mat)
    base.position.y = 0.06
    group.add(base)

    let symbol: THREE.Mesh
    if (type === 'BOMB_RANGE')      symbol = new THREE.Mesh(new THREE.OctahedronGeometry(0.22), mat)
    else if (type === 'BOMB_COUNT') symbol = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 8), mat)
    else if (type === 'SPEED')      symbol = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.38, 6), mat)
    else                            symbol = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.38, 6), mat)

    symbol.position.y = 0.42; symbol.castShadow = true
    group.add(symbol)

    const light = new THREE.PointLight(mat.color, 1.4, 3)
    light.position.y = 0.42
    group.add(light)

    group.position.set(x, 0, z)
    this.scene.add(group)
    this.entityMeshes.set(id, group)

    let t = Math.random() * Math.PI * 2
    this.animCallbacks.set(id, (delta) => {
      t += delta * 2
      symbol.position.y = 0.38 + Math.sin(t) * 0.1
      symbol.rotation.y += delta * 2
    })
  }

  // ─── Explosiones ────────────────────────────────────────────────────────────

  addExplosion(cells: { x: number; z: number }[]) {
    const id = `exp_${Date.now()}_${Math.random()}`
    const group = new THREE.Group()
    const expMats: THREE.MeshLambertMaterial[] = []

    for (const cell of cells) {
      const mat = new THREE.MeshLambertMaterial({
        color: 0xf97316, emissive: 0xf97316, emissiveIntensity: 1,
        transparent: true, opacity: 1,
      })
      expMats.push(mat)
      const blastBase = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.65, 0.88), mat)
      blastBase.position.set(cell.x, 0.33, cell.z)
      group.add(blastBase)

      const blastColumn = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.1, 0.22), mat)
      blastColumn.position.set(cell.x, 0.55, cell.z)
      group.add(blastColumn)
    }

    const light = new THREE.PointLight(0xff4400, 5, 6)
    if (cells[0]) light.position.set(cells[0].x, 0.5, cells[0].z)
    group.add(light)

    this.scene.add(group)
    this.entityMeshes.set(id, group)

    // Fase 1: explosión viva (0.45s fade out)
    let ttl = 0.45
    this.animCallbacks.set(id, (delta) => {
      ttl -= delta
      const alpha = Math.max(0, ttl / 0.45)
      expMats.forEach(m => { m.opacity = alpha })
      light.intensity = alpha * 5
      if (ttl <= 0) this.pendingRemoval.push(id)
    })

    // Fase 2: rastro de quemado en el suelo (persiste 3s luego desaparece)
    this.addScorch(cells)
  }

  private addScorch(cells: { x: number; z: number }[]) {
    const scorchId = `scorch_${Date.now()}_${Math.random()}`
    const group = new THREE.Group()
    const scorchMats: THREE.MeshLambertMaterial[] = []

    for (const cell of cells) {
      const mat = new THREE.MeshLambertMaterial({
        color: 0x1a0a00,
        transparent: true,
        opacity: 0.85,
      })
      scorchMats.push(mat)
      // Plano fino sobre el suelo
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(0.82, 0.82), mat)
      mesh.rotation.x = -Math.PI / 2
      mesh.position.set(cell.x, 0.01, cell.z)
      group.add(mesh)

      // Cruz de quemado más oscura
      const crossMat = new THREE.MeshLambertMaterial({
        color: 0x0a0500,
        transparent: true,
        opacity: 0.6,
      })
      scorchMats.push(crossMat)
      const crossH = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.18), crossMat)
      crossH.rotation.x = -Math.PI / 2
      crossH.position.set(cell.x, 0.015, cell.z)
      group.add(crossH)

      const crossV = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 0.7), crossMat)
      crossV.rotation.x = -Math.PI / 2
      crossV.position.set(cell.x, 0.015, cell.z)
      group.add(crossV)
    }

    this.scene.add(group)
    this.entityMeshes.set(scorchId, group)

    // Fade out después de 3 segundos
    let ttl = 3.0
    this.animCallbacks.set(scorchId, (delta) => {
      ttl -= delta
      if (ttl < 1.0) {
        const alpha = Math.max(0, ttl)
        scorchMats.forEach(m => { m.opacity = m.opacity > 0.5 ? alpha * 0.85 : alpha * 0.6 })
      }
      if (ttl <= 0) this.pendingRemoval.push(scorchId)
    })
  }

  // ─── Utilidades ─────────────────────────────────────────────────────────────

  moveEntity(id: string, x: number, z: number) {
    const obj = this.entityMeshes.get(id)
    if (!obj) return
    obj.position.x = x; obj.position.z = z
  }

  removeEntity(id: string) {
    const obj = this.entityMeshes.get(id)
    if (obj) this.scene.remove(obj)
    this.entityMeshes.delete(id)
    this.animCallbacks.delete(id)
    this.animCallbacks.delete(`smooth_${id}`)
  }

  hasEntity(id: string) { return this.entityMeshes.has(id) }
  getEntityIds() { return [...this.entityMeshes.keys()] }

  // Devuelve la posición visual actual (interpolada) de una entidad
  getEntityVisualPos(id: string): { x: number; z: number } | null {
    const obj = this.entityMeshes.get(id)
    if (!obj) return null
    return { x: obj.position.x, z: obj.position.z }
  }

  // Expone la dirección de cara de la cámara para que GameScene3D pueda transformar el input
  getFacing(): { x: number; z: number } {
    return { x: this.facing.x, z: this.facing.z }
  }

  flashEntity(id: string) {
    const obj = this.entityMeshes.get(id)
    if (!obj) return
    let t = 0
    const iv = setInterval(() => {
      obj.visible = ++t % 2 === 0
      if (t >= 8) { obj.visible = true; clearInterval(iv) }
    }, 80)
  }

  killEntity(id: string) {
    const obj = this.entityMeshes.get(id)
    if (!obj) return
    let s = 1
    const iv = setInterval(() => {
      s += 0.15; obj.scale.set(s, s, s)
      if (s > 2) { this.removeEntity(id); clearInterval(iv) }
    }, 30)
  }

  // ─── Loop ───────────────────────────────────────────────────────────────────

  start(onFrame?: (deltaMs: number) => void) {
    this.lastTime = performance.now()
    const loop = (now: number) => {
      this.animFrame = requestAnimationFrame(loop)
      const delta = Math.min((now - this.lastTime) / 1000, 0.1)
      this.lastTime = now

      this.animCallbacks.forEach(cb => cb(delta))

      const player1 = this.entityMeshes.get('player1')
      if (player1) {
        this.applyCameraPose(player1.position.x, player1.position.z)
      }

      if (this.pendingRemoval.length > 0) {
        this.pendingRemoval.forEach(id => this.removeEntity(id))
        this.pendingRemoval = []
      }

      onFrame?.(delta * 1000)
      this.renderer.render(this.scene, this.camera)
    }
    this.animFrame = requestAnimationFrame(loop)
  }

  stop() { cancelAnimationFrame(this.animFrame) }

  destroy() {
    this.stop()
    this.renderer.dispose()
    this.renderer.domElement.remove()
  }
}
