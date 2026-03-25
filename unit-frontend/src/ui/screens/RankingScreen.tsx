import React, { useEffect, useState } from 'react'
import { getRanking } from '../../services/score-api.client'
import { RankingEntry } from '../../types/game.types'
import './RankingScreen.scss'

interface Props { onBack: () => void }

export const RankingScreen: React.FC<Props> = ({ onBack }) => {
  const [entries, setEntries] = useState<RankingEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    getRanking(10)
      .then(setEntries)
      .catch(() => setError('No se pudo cargar el ranking'))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="ranking">
      <h2>🏆 Ranking Global</h2>
      {loading && <p>Cargando...</p>}
      {error && <p className="ranking__error">{error}</p>}
      {!loading && !error && (
        <ol data-testid="ranking-list" className="ranking__list">
          {entries.map(e => (
            <li key={e.position} className="ranking__item">
              <span className="ranking__pos">#{e.position}</span>
              <span className="ranking__alias">{e.alias}</span>
              <span className="ranking__points">{e.points} pts</span>
              <span className="ranking__level">Nivel {e.level}</span>
            </li>
          ))}
          {entries.length === 0 && <li>Sin puntuaciones aún</li>}
        </ol>
      )}
      <button onClick={onBack}>Volver</button>
    </div>
  )
}
