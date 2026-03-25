import { RankingEntry } from '../types/game.types'

const API_URL = import.meta.env['VITE_API_URL'] ?? ''

export interface SubmitScorePayload {
  alias: string
  points: number
  level: number
}

export async function submitScore(payload: SubmitScorePayload): Promise<void> {
  try {
    await fetch(`${API_URL}/scores`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
  } catch (err) {
    console.error('[ScoreApiClient] Error al guardar puntuación:', err)
  }
}

export async function getRanking(limit = 10): Promise<RankingEntry[]> {
  const res = await fetch(`${API_URL}/scores/ranking?limit=${limit}`)
  if (!res.ok) throw new Error(`Error al obtener ranking: ${res.status}`)
  return res.json() as Promise<RankingEntry[]>
}
