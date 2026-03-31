// Sonidos procedurales con Web Audio API — sin archivos externos

let ctx: AudioContext | null = null

function getCtx(): AudioContext {
  if (!ctx) ctx = new AudioContext()
  // Reanudar si estaba suspendido (política de autoplay)
  if (ctx.state === 'suspended') ctx.resume()
  return ctx
}

function gain(ac: AudioContext, value: number): GainNode {
  const g = ac.createGain()
  g.gain.value = value
  g.connect(ac.destination)
  return g
}

// Paso de caminar: click suave
export function playFootstep() {
  try {
    const ac = getCtx()
    const osc = ac.createOscillator()
    const g = gain(ac, 0.08)
    osc.type = 'sine'
    osc.frequency.setValueAtTime(180, ac.currentTime)
    osc.frequency.exponentialRampToValueAtTime(80, ac.currentTime + 0.06)
    osc.connect(g)
    osc.start()
    osc.stop(ac.currentTime + 0.06)
  } catch { /* silencioso si no hay contexto */ }
}

// Colocar bomba: "plop" grave
export function playBombPlace() {
  try {
    const ac = getCtx()
    const osc = ac.createOscillator()
    const g = gain(ac, 0.18)
    osc.type = 'sine'
    osc.frequency.setValueAtTime(120, ac.currentTime)
    osc.frequency.exponentialRampToValueAtTime(55, ac.currentTime + 0.12)
    g.gain.setValueAtTime(0.18, ac.currentTime)
    g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + 0.12)
    osc.connect(g)
    osc.start()
    osc.stop(ac.currentTime + 0.12)
  } catch { /* */ }
}

// Explosión: ruido + boom
export function playExplosion() {
  try {
    const ac = getCtx()

    // Ruido blanco
    const bufLen = ac.sampleRate * 0.4
    const buf = ac.createBuffer(1, bufLen, ac.sampleRate)
    const data = buf.getChannelData(0)
    for (let i = 0; i < bufLen; i++) data[i] = Math.random() * 2 - 1

    const noise = ac.createBufferSource()
    noise.buffer = buf

    const noiseGain = ac.createGain()
    noiseGain.gain.setValueAtTime(0.5, ac.currentTime)
    noiseGain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + 0.4)

    const filter = ac.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.value = 400

    noise.connect(filter)
    filter.connect(noiseGain)
    noiseGain.connect(ac.destination)
    noise.start()
    noise.stop(ac.currentTime + 0.4)

    // Tono grave de impacto
    const osc = ac.createOscillator()
    const g = gain(ac, 0.4)
    osc.type = 'sine'
    osc.frequency.setValueAtTime(80, ac.currentTime)
    osc.frequency.exponentialRampToValueAtTime(20, ac.currentTime + 0.3)
    g.gain.setValueAtTime(0.4, ac.currentTime)
    g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + 0.3)
    osc.connect(g)
    osc.start()
    osc.stop(ac.currentTime + 0.3)
  } catch { /* */ }
}

// Recoger power-up: chime ascendente
export function playPowerUp() {
  try {
    const ac = getCtx()
    const freqs = [523, 659, 784, 1047]
    freqs.forEach((f, i) => {
      const osc = ac.createOscillator()
      const g = gain(ac, 0.12)
      osc.type = 'sine'
      osc.frequency.value = f
      g.gain.setValueAtTime(0.12, ac.currentTime + i * 0.07)
      g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + i * 0.07 + 0.15)
      osc.connect(g)
      osc.start(ac.currentTime + i * 0.07)
      osc.stop(ac.currentTime + i * 0.07 + 0.15)
    })
  } catch { /* */ }
}

// Daño recibido: hit corto
export function playHit() {
  try {
    const ac = getCtx()
    const osc = ac.createOscillator()
    const g = gain(ac, 0.2)
    osc.type = 'sawtooth'
    osc.frequency.setValueAtTime(300, ac.currentTime)
    osc.frequency.exponentialRampToValueAtTime(100, ac.currentTime + 0.1)
    g.gain.setValueAtTime(0.2, ac.currentTime)
    g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + 0.1)
    osc.connect(g)
    osc.start()
    osc.stop(ac.currentTime + 0.1)
  } catch { /* */ }
}
