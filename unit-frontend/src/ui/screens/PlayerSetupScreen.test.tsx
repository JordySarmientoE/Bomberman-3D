import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { PlayerSetupScreen } from './PlayerSetupScreen'

describe('PlayerSetupScreen', () => {
  it('botón iniciar deshabilitado sin alias', () => {
    render(<PlayerSetupScreen onStart={vi.fn()} onBack={vi.fn()} />)
    expect(screen.getByTestId('setup-start-button')).toBeDisabled()
  })

  it('habilita iniciar al ingresar alias', () => {
    render(<PlayerSetupScreen onStart={vi.fn()} onBack={vi.fn()} />)
    fireEvent.change(screen.getByTestId('setup-alias-player1-input'), { target: { value: 'Alice' } })
    expect(screen.getByTestId('setup-start-button')).not.toBeDisabled()
  })

  it('llama onStart con config de 1 jugador', () => {
    const onStart = vi.fn()
    render(<PlayerSetupScreen onStart={onStart} onBack={vi.fn()} />)
    fireEvent.change(screen.getByTestId('setup-alias-player1-input'), { target: { value: 'Alice' } })
    fireEvent.click(screen.getByTestId('setup-start-button'))
    expect(onStart).toHaveBeenCalledWith({ playerCount: 1, aliases: ['Alice'] })
  })
})
