import React, { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer
} from 'recharts'

export default function ProgressCharts({ sessions }) {
  const [allExercises, setAllExercises] = useState([])
  const [allLogs, setAllLogs] = useState([])
  const [selectedExercise, setSelectedExercise] = useState(null)
  const [loading, setLoading] = useState(true)
  const [filterSession, setFilterSession] = useState('all')

  useEffect(() => {
    loadAll()
  }, [])

  async function loadAll() {
    setLoading(true)
    const [{ data: exData }, { data: logData }] = await Promise.all([
      supabase.from('exercises').select('*').order('session_id,order_num'),
      supabase.from('workout_logs').select('*')
    ])
    setAllExercises(exData || [])
    setAllLogs(logData || [])
    if (exData?.length) setSelectedExercise(exData[0])
    setLoading(false)
  }

  function getChartData(exerciseId) {
    const weeks = Array.from({length: 16}, (_, i) => i + 1)
    return weeks.map(week => {
      const weekLogs = allLogs.filter(l => l.exercise_id === exerciseId && l.week === week)
      if (!weekLogs.length) return { week: `W${week}`, weight: null, reps: null, rir: null }
      const avgWeight = weekLogs.reduce((s, l) => s + (l.weight_used || 0), 0) / weekLogs.length
      const avgReps = weekLogs.reduce((s, l) => s + (l.reps_done || 0), 0) / weekLogs.length
      const avgRir = weekLogs.reduce((s, l) => s + (l.rir || 0), 0) / weekLogs.length
      return {
        week: `W${week}`,
        weight: Math.round(avgWeight * 10) / 10 || null,
        reps: Math.round(avgReps * 10) / 10 || null,
        rir: Math.round(avgRir * 10) / 10 || null,
      }
    })
  }

  function getSessionName(sessionId) {
    const s = sessions.find(s => s.id === sessionId)
    return s ? `Session ${s.name}` : ''
  }

  function hasData(exerciseId) {
    return allLogs.some(l => l.exercise_id === exerciseId)
  }

  const filteredExercises = allExercises.filter(e =>
    filterSession === 'all' ? true : e.session_id === parseInt(filterSession)
  )

  if (loading) return <div className="chart-loading">Loading progress data…</div>

  const chartData = selectedExercise ? getChartData(selectedExercise.id) : []
  const hasAnyData = selectedExercise ? hasData(selectedExercise.id) : false

  return (
    <div className="progress-view">
      <h2 className="progress-title">Progress Tracker</h2>

      {/* Session filter */}
      <div className="session-filter">
        <button className={filterSession === 'all' ? 'active' : ''} onClick={() => setFilterSession('all')}>All</button>
        {sessions.map(s => (
          <button
            key={s.id}
            className={filterSession === String(s.id) ? 'active' : ''}
            onClick={() => setFilterSession(String(s.id))}
          >Session {s.name}</button>
        ))}
      </div>

      {/* Exercise selector */}
      <div className="exercise-selector">
        {filteredExercises.map(ex => (
          <button
            key={ex.id}
            className={`ex-select-btn ${selectedExercise?.id === ex.id ? 'active' : ''} ${hasData(ex.id) ? 'has-data' : ''}`}
            onClick={() => setSelectedExercise(ex)}
          >
            <span className="ex-select-name">{ex.name_en}</span>
            <span className="ex-select-session">{getSessionName(ex.session_id)}</span>
            {hasData(ex.id) && <span className="data-dot" />}
          </button>
        ))}
      </div>

      {/* Charts */}
      {selectedExercise && (
        <div className="charts-panel">
          <h3 className="chart-title">{selectedExercise.name_en}</h3>

          {!hasAnyData && (
            <div className="no-data">No data logged yet for this exercise. Start logging sets to see your progress!</div>
          )}

          {hasAnyData && (
            <>
              <div className="chart-wrap">
                <p className="chart-label">Weight Used (kg)</p>
                <ResponsiveContainer width="100%" height={200}>
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e2a1e" />
                    <XAxis dataKey="week" tick={{ fill: '#7aff7a', fontSize: 12 }} />
                    <YAxis tick={{ fill: '#7aff7a', fontSize: 12 }} />
                    <Tooltip
                      contentStyle={{ background: '#0d1a0d', border: '1px solid #7aff7a', borderRadius: 8 }}
                      labelStyle={{ color: '#7aff7a' }}
                    />
                    <Line type="monotone" dataKey="weight" stroke="#7aff7a" strokeWidth={2} dot={{ r: 5, fill: '#7aff7a' }} connectNulls />
                  </LineChart>
                </ResponsiveContainer>
              </div>

              <div className="chart-wrap">
                <p className="chart-label">Avg Reps Done</p>
                <ResponsiveContainer width="100%" height={180}>
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e2a1e" />
                    <XAxis dataKey="week" tick={{ fill: '#7aff7a', fontSize: 12 }} />
                    <YAxis tick={{ fill: '#7aff7a', fontSize: 12 }} />
                    <Tooltip
                      contentStyle={{ background: '#0d1a0d', border: '1px solid #7aff7a', borderRadius: 8 }}
                      labelStyle={{ color: '#7aff7a' }}
                    />
                    <Line type="monotone" dataKey="reps" stroke="#ffca44" strokeWidth={2} dot={{ r: 5, fill: '#ffca44' }} connectNulls />
                  </LineChart>
                </ResponsiveContainer>
              </div>

              <div className="chart-wrap">
                <p className="chart-label">Avg RIR (Reps In Reserve)</p>
                <ResponsiveContainer width="100%" height={180}>
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e2a1e" />
                    <XAxis dataKey="week" tick={{ fill: '#7aff7a', fontSize: 12 }} />
                    <YAxis tick={{ fill: '#7aff7a', fontSize: 12 }} />
                    <Tooltip
                      contentStyle={{ background: '#0d1a0d', border: '1px solid #7aff7a', borderRadius: 8 }}
                      labelStyle={{ color: '#7aff7a' }}
                    />
                    <Line type="monotone" dataKey="rir" stroke="#ff6b6b" strokeWidth={2} dot={{ r: 5, fill: '#ff6b6b' }} connectNulls />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  )
}
