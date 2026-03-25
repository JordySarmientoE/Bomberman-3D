import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { MainMenuScreen } from './MainMenuScreen'

describe('MainMenuScreen', () => {
  it('renderiza botones de jugar y ranking', () => {
    render(<MainMenuScreen onPlay={vi.fn()} onRanking={vi.fn()} />)
    expect(screen.getByTestId('main-menu-play-button')).toBeInTheDocument()
    expect(screen.getByTestId('main-menu-ranking-button')).toBeInTheDocument()
  })

  it('llama onPlay al hacer click en Jugar', () => {
    const onPlay = vi.fn()
    render(<MainMenuScreen onPlay={onPlay} onRanking={vi.fn()} />)
    fireEvent.click(screen.getByTestId('main-menu-play-button'))
    expect(onPlay).toHaveBeenCalledTimes(1)
  })

  it('llama onRanking al hacer click en Ranking', () => {
    const onRanking = vi.fn()
    render(<MainMenuScreen onPlay={vi.fn()} onRanking={onRanking} />)
    fireEvent.click(screen.getByTestId('main-menu-ranking-button'))
    expect(onRanking).toHaveBeenCalledTimes(1)
  })
})
