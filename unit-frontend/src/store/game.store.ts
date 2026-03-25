import { create } from 'zustand'
import { PlayerState, GamePhase } from '../types/game.types'

interface GameStore {
  phase: GamePhase
  score: number
  level: number
  players: PlayerState[]
  setPhase: (phase: GamePhase) => void
  setScore: (score: number) => void
  setLevel: (level: number) => void
  setPlayers: (players: PlayerState[]) => void
}

export const useGameStore = create<GameStore>((set) => ({
  phase: 'MENU',
  score: 0,
  level: 1,
  players: [],
  setPhase: (phase) => set({ phase }),
  setScore: (score) => set({ score }),
  setLevel: (level) => set({ level }),
  setPlayers: (players) => set({ players }),
}))
