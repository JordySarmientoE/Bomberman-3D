import { Score, DomainError } from '../../src/domain/score.entity'

const expectDomainError = (fn: () => unknown, code: string) => {
  let caught: unknown
  try { fn() } catch (e) { caught = e }
  expect(caught).toBeInstanceOf(DomainError)
  expect((caught as DomainError).code).toBe(code)
}

describe('Score.create', () => {
  it('crea una puntuación válida', () => {
    const score = Score.create('Player1', 100, 2)
    expect(score.alias).toBe('Player1')
    expect(score.points).toBe(100)
    expect(score.level).toBe(2)
    expect(score.id).toBeDefined()
    expect(score.timestamp).toBeInstanceOf(Date)
  })

  it('aplica trim al alias', () => {
    const score = Score.create('  Player1  ', 0, 1)
    expect(score.alias).toBe('Player1')
  })

  it('lanza INVALID_ALIAS si alias está vacío', () => {
    expectDomainError(() => Score.create('', 10, 1), 'INVALID_ALIAS')
  })

  it('lanza INVALID_ALIAS si alias supera 20 caracteres', () => {
    expectDomainError(() => Score.create('a'.repeat(21), 10, 1), 'INVALID_ALIAS')
  })

  it('lanza INVALID_POINTS si points es negativo', () => {
    expectDomainError(() => Score.create('Player1', -1, 1), 'INVALID_POINTS')
  })

  it('lanza INVALID_POINTS si points es decimal', () => {
    expectDomainError(() => Score.create('Player1', 1.5, 1), 'INVALID_POINTS')
  })

  it('lanza INVALID_LEVEL si level es 0', () => {
    expectDomainError(() => Score.create('Player1', 10, 0), 'INVALID_LEVEL')
  })

  it('acepta points igual a 0', () => {
    const score = Score.create('Player1', 0, 1)
    expect(score.points).toBe(0)
  })
})
