import React, { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'

export default function SessionView({ session, exercises, currentWeek }) {
  const [logs, setLogs] = useState({}) // { exerciseId_setNum: {reps, weight, rir} }
  const [savedLogs, setSavedLogs] = useState({}) // existing logs from DB
  const [saving, setSaving] = useState({})
  const [expandedEx, setExpandedEx] = useState(null)
  const [restTimer, setRestTimer] = useState(null)
  const [restSeconds, setRestSeconds] = useState(0)

  useEffect(() => {
    if (exercises.length > 0) loadExistingLogs()
  }, [exercises, currentWeek])

  // Rest timer
  useEffect(() => {
    if (restTimer === null) return
    if (restSeconds <= 0) { setRestTimer(null); return }
    const id = setTimeout(() => setRestSeconds(s => s - 1), 1000)
    return () => clearTimeout(id)
  }, [restSeconds, restTimer])

  async function loadExistingLogs() {
    const exIds = exercises.map(e => e.id)
    const { data } = await supabase
      .from('workout_logs')
      .select('*')
      .in('exercise_id', exIds)
      .eq('week', currentWeek)
    if (!data) return
    const byKey = {}
    data.forEach(log => {
      const key = `${log.exercise_id}_${log.set_number}`
      byKey[key] = log
    })
    setSavedLogs(byKey)
    // Pre-fill local state
    const prefilled = {}
    data.forEach(log => {
      const key = `${log.exercise_id}_${log.set_number}`
      prefilled[key] = { reps: log.reps_done ?? '', weight: log.weight_used ?? '', rir: log.rir ?? '' }
    })
    setLogs(prefilled)
  }

  function handleInput(exerciseId, setNum, field, value) {
    const key = `${exerciseId}_${setNum}`
    setLogs(prev => ({ ...prev, [key]: { ...prev[key], [field]: value } }))
  }

  async function saveSet(exerciseId, setNum) {
    const key = `${exerciseId}_${setNum}`
    const entry = logs[key] || {}
    setSaving(prev => ({ ...prev, [key]: true }))

    const payload = {
      exercise_id: exerciseId,
      week: currentWeek,
      set_number: setNum,
      reps_done: entry.reps !== '' ? parseInt(entry.reps) : null,
      weight_used: entry.weight !== '' ? parseFloat(entry.weight) : null,
      rir: entry.rir !== '' ? parseInt(entry.rir) : null,
    }

    const existing = savedLogs[key]
    let error
    if (existing) {
      ;({ error } = await supabase.from('workout_logs').update(payload).eq('id', existing.id))
    } else {
      const { data, error: e } = await supabase.from('workout_logs').insert(payload).select().single()
      if (!e && data) setSavedLogs(prev => ({ ...prev, [key]: data }))
      error = e
    }

    setSaving(prev => ({ ...prev, [key]: false }))
    if (!error) {
      // Start rest timer using exercise rest time
      const ex = exercises.find(e => e.id === exerciseId)
      if (ex?.rest) {
        const match = ex.rest.match(/(\d+)/)
        if (match) { setRestSeconds(parseInt(match[1])); setRestTimer(Date.now()) }
      }
    }
  }

  function isSetLogged(exerciseId, setNum) {
    const key = `${exerciseId}_${setNum}`
    return !!savedLogs[key]
  }

  const coachNotesMap = {
    // Week 12 notes from spreadsheet
    'High Bar Squat': { 12: 'Deload: 3 sets × 6 reps @ 50kg, 120s rest' },
    'Bench Press': { 12: 'Deload: 3 sets × 5 reps @ 50kg, 120s rest' },
    'Chin Up': { 12: 'Deload: 2 sets bodyweight only' },
    'Landmine Press': { 12: 'Deload: 32.5kg' },
    'Front Foot Elevated Split Squat': { 12: 'Deload: 15kg' },
    'Trap Bar Deadlift': { 12: 'Deload: skip this exercise' },
    'Incline Dumbbell Press': { 12: 'Deload: 30kg' },
    'One Arm Row': { 12: 'Deload: 22.5kg' },
  }

  function getCoachNote(exName, week) {
    return coachNotesMap[exName]?.[week] || null
  }

  return (
    <div className="session-view">
      {/* Rest Timer Banner */}
      {restTimer !== null && restSeconds > 0 && (
        <div className="rest-banner" onClick={() => setRestTimer(null)}>
          <span className="rest-icon">⏱</span>
          <span className="rest-time">{restSeconds}s rest</span>
          <span className="rest-skip">tap to dismiss</span>
        </div>
      )}
      {restTimer !== null && restSeconds === 0 && (
        <div className="rest-banner done" onClick={() => setRestTimer(null)}>
          <span className="rest-icon">💪</span>
          <span className="rest-time">Rest complete — go!</span>
        </div>
      )}

      <div className="exercise-list">
        {exercises.map(ex => {
          const isExpanded = expandedEx === ex.id
          const allLogged = [1,2,3].every(s => isSetLogged(ex.id, s))
          const coach = getCoachNote(ex.name_en, currentWeek)

          return (
            <div key={ex.id} className={`exercise-card ${allLogged ? 'completed' : ''}`}>
              <button
                className="exercise-header"
                onClick={() => setExpandedEx(isExpanded ? null : ex.id)}
              >
                <div className="ex-left">
                  <span className="ex-num">{ex.order_num}</span>
                  <div className="ex-info">
                    <span className="ex-name">{ex.name_en}</span>
                    <span className="ex-meta">{ex.sets}×{ex.reps} · {ex.tempo} · {ex.rest}</span>
                  </div>
                </div>
                <div className="ex-right">
                  {allLogged && <span className="done-badge">✓</span>}
                  <span className="chevron">{isExpanded ? '▲' : '▼'}</span>
                </div>
              </button>

              {isExpanded && (
                <div className="exercise-body">
                  {/* Info pills */}
                  <div className="info-pills">
                    <span className="pill">📈 {ex.progression}</span>
                    {ex.starting_weight && <span className="pill">🎯 Start: {ex.starting_weight}kg</span>}
                  </div>

                  {/* Coach notes */}
                  {(ex.notes || coach) && (
                    <div className="coach-note">
                      <span className="note-label">📋 Coach</span>
                      {coach && <p className="note-week">Week {currentWeek}: {coach}</p>}
                      {ex.notes && <p>{ex.notes}</p>}
                    </div>
                  )}

                  {/* Set logging */}
                  <div className="sets-container">
                    <div className="sets-header">
                      <span>SET</span>
                      <span>REPS</span>
                      <span>WEIGHT (kg)</span>
                      <span>RIR</span>
                      <span></span>
                    </div>
                    {[1,2,3].map(setNum => {
                      const key = `${ex.id}_${setNum}`
                      const entry = logs[key] || {}
                      const logged = isSetLogged(ex.id, setNum)
                      return (
                        <div key={setNum} className={`set-row ${logged ? 'logged' : ''}`}>
                          <span className="set-num">{setNum}</span>
                          <input
                            type="number"
                            placeholder={ex.reps}
                            value={entry.reps ?? ''}
                            onChange={e => handleInput(ex.id, setNum, 'reps', e.target.value)}
                            className="set-input"
                          />
                          <input
                            type="number"
                            step="0.5"
                            placeholder={ex.starting_weight || '—'}
                            value={entry.weight ?? ''}
                            onChange={e => handleInput(ex.id, setNum, 'weight', e.target.value)}
                            className="set-input"
                          />
                          <input
                            type="number"
                            placeholder="0-3"
                            min="0" max="5"
                            value={entry.rir ?? ''}
                            onChange={e => handleInput(ex.id, setNum, 'rir', e.target.value)}
                            className="set-input rir-input"
                          />
                          <button
                            className={`log-btn ${logged ? 'logged' : ''} ${saving[key] ? 'saving' : ''}`}
                            onClick={() => saveSet(ex.id, setNum)}
                          >
                            {saving[key] ? '…' : logged ? '✓' : 'LOG'}
                          </button>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
