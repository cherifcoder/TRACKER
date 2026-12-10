import { useState, useEffect, useCallback } from 'react'
import { loadState, saveState, uid } from '../utils/storage.js'
import { seedData } from '../utils/seed.js'
import { todayStr } from '../utils/date.js'

export function useHabits() {
  const [state, setState] = useState(() => loadState() || seedData())
  useEffect(() => { saveState(state) }, [state])

  const addHabit = useCallback((data) => {
    const habit = { id: uid(), ...data, target: +data.target || 0 }
    setState(s => ({ ...s, habits: [...s.habits, habit] }))
    return habit
  }, [])
  const updateHabit = useCallback((id, data) => {
    setState(s => ({ habits: s.habits.map(h => h.id === id ? { ...h, ...data, target: +data.target || 0 } : h), entries: s.entries }))
  }, [])
  const deleteHabit = useCallback((id) => {
    setState(s => ({ habits: s.habits.filter(h => h.id !== id), entries: s.entries.filter(e => e.habitId !== id) }))
  }, [])

  const addEntry = useCallback((habitId, entry) => {
    const e = { id: uid(), habitId, date: entry.date || todayStr(), value: +entry.value || 0, durationMin: +entry.durationMin || 0, checked: !!entry.checked }
    setState(s => ({ ...s, entries: [...s.entries, e] }))
    return e
  }, [])
  const deleteEntry = useCallback((id) => setState(s => ({ ...s, entries: s.entries.filter(e => e.id !== id) })), [])
  const toggleDay = useCallback((habit, date) => {
    setState(s => {
      const existing = s.entries.filter(e => e.habitId === habit.id && e.date === date)
      const isChecked = existing.some(e => e.checked)
      if (isChecked) return { ...s, entries: s.entries.filter(e => !(e.habitId === habit.id && e.date === date && e.checked)) }
      return { ...s, entries: [...s.entries, { id: uid(), habitId: habit.id, date, value: habit.mode === 'counter' ? 0 : 0, durationMin: 0, checked: true }] }
    })
  }, [])
  const resetDemo = useCallback(() => setState(seedData()), [])
  const importData = useCallback((data) => {
    if (data && Array.isArray(data.habits) && Array.isArray(data.entries)) { setState(data); return true }
    return false
  }, [])

  return { habits: state.habits, entries: state.entries, addHabit, updateHabit, deleteHabit, addEntry, deleteEntry, toggleDay, resetDemo, importData, setState }
}
