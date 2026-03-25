import { v4 as uuidv4 } from 'uuid'

export class DomainError extends Error {
  constructor(public readonly code: string, message: string) {
    super(message)
    this.name = 'DomainError'
  }
}

export interface ScoreProps {
  id: string
  alias: string
  points: number
  level: number
  timestamp: Date
}

export class Score {
  readonly id: string
  readonly alias: string
  readonly points: number
  readonly level: number
  readonly timestamp: Date

  private constructor(props: ScoreProps) {
    this.id = props.id
    this.alias = props.alias
    this.points = props.points
    this.level = props.level
    this.timestamp = props.timestamp
  }

  static create(alias: string, points: number, level: number): Score {
    const trimmed = alias?.trim()
    if (!trimmed || trimmed.length === 0) {
      throw new DomainError('INVALID_ALIAS', 'El alias no puede estar vacío')
    }
    if (trimmed.length > 20) {
      throw new DomainError('INVALID_ALIAS', 'El alias no puede superar 20 caracteres')
    }
    if (!Number.isInteger(points) || points < 0) {
      throw new DomainError('INVALID_POINTS', 'Los puntos deben ser un entero >= 0')
    }
    if (!Number.isInteger(level) || level < 1) {
      throw new DomainError('INVALID_LEVEL', 'El nivel debe ser un entero >= 1')
    }

    return new Score({
      id: uuidv4(),
      alias: trimmed,
      points,
      level,
      timestamp: new Date(),
    })
  }

  static reconstitute(props: ScoreProps): Score {
    return new Score(props)
  }
}
