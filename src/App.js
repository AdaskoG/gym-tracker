import React, { useState, useEffect } from 'react'
import { supabase } from './lib/supabase'
import SessionView from './components/SessionView'
import ProgressCharts from './components/ProgressCharts'
import './App.css'

export default function App() {
  const [sessions, setSessions] = useState([])
  const [activeSession, setActiveSession] = useState(null)
  const [exercises, setExercises] = useState([])
  const [view, setView] = useState('workout') // 'workout' | 'progress'
  const [currentWeek, setCurrentWeek] = useState(9)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    loadSessions()
  }, [])

  useEffect(() => {
    if (activeSession) loadExercises(activeSession.id)
  }, [activeSession])

  async function loadSessions() {
    setLoading(true)
    const { data, error } = await supabase.from('sessions').select('*').order('id')
    if (error) { setError(error.message); setLoading(false); return }
    setSessions(data)
    setActiveSession(data[0])
    setLoading(false)
  }

  async function loadExercises(sessionId) {
    const { data, error } = await supabase
      .from('exercises')
      .select('*')
      .eq('session_id', sessionId)
      .order('order_num')
    if (!error) setExercises(data)
  }

  if (loading) return (
    <div className="loading-screen">
      <div className="loading-bar"><div className="loading-fill" /></div>
      <p>Loading your program...</p>
    </div>
  )

  if (error) return (
    <div className="error-screen">
      <h2>Connection Error</h2>
      <p>{error}</p>
      <p>Make sure you've run the SQL schema in Supabase.</p>
    </div>
  )

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-top">
          <h1 className="app-title">IRON<span>LOG</span></h1>
          <div className="week-selector">
            {Array.from({length: 16}, (_, i) => i + 1).map(w => (
              <button
                key={w}
                className={`week-btn ${currentWeek === w ? 'active' : ''}`}
                onClick={() => setCurrentWeek(w)}
              >W{w}</button>
            ))}
          </div>
        </div>
        <div className="session-tabs">
          {sessions.map(s => (
            <button
              key={s.id}
              className={`session-tab ${activeSession?.id === s.id && view === 'workout' ? 'active' : ''}`}
              onClick={() => { setActiveSession(s); setView('workout') }}
            >
              Session {s.name}
            </button>
          ))}
          <button
            className={`session-tab progress-tab ${view === 'progress' ? 'active' : ''}`}
            onClick={() => setView('progress')}
          >
            📈 Progress
          </button>
        </div>
      </header>

      <main className="app-main">
        {view === 'workout' && activeSession && (
          <SessionView
            session={activeSession}
            exercises={exercises}
            currentWeek={currentWeek}
          />
        )}
        {view === 'progress' && (
          <ProgressCharts sessions={sessions} />
        )}
      </main>
    </div>
  )
}
