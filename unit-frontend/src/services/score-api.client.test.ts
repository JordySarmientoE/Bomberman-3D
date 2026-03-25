import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { submitScore, getRanking } from './score-api.client'

beforeEach(() => {
  vi.spyOn(globalThis, 'fetch')
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe('ScoreApiClient', () => {
  it('submitScore llama a POST /scores', async () => {
    vi.mocked(globalThis.fetch).mockResolvedValue(new Response(null, { status: 201 }))
    await submitScore({ alias: 'Player1', points: 100, level: 2 })
    expect(globalThis.fetch).toHaveBeenCalledWith(
      expect.stringContaining('/scores'),
      expect.objectContaining({ method: 'POST' }),
    )
  })

  it('submitScore no lanza si hay error de red', async () => {
    vi.mocked(globalThis.fetch).mockRejectedValue(new Error('Network error'))
    vi.spyOn(console, 'error').mockImplementation(() => undefined)
    await expect(submitScore({ alias: 'P1', points: 0, level: 1 })).resolves.toBeUndefined()
  })

  it('getRanking retorna lista de entradas', async () => {
    const mockData = [{ position: 1, alias: 'Alice', points: 500, level: 3, timestamp: '' }]
    vi.mocked(globalThis.fetch).mockResolvedValue(new Response(JSON.stringify(mockData), { status: 200 }))
    const result = await getRanking(10)
    expect(result).toEqual(mockData)
  })

  it('getRanking lanza si la respuesta no es ok', async () => {
    vi.mocked(globalThis.fetch).mockResolvedValue(new Response(null, { status: 500 }))
    await expect(getRanking()).rejects.toThrow('500')
  })
})
