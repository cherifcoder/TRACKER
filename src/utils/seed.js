import { todayStr, addDays, periodRange } from './date.js'
import { uid } from './storage.js'

export function seedData() {
  const t = todayStr()
  const weekStart = periodRange('week', t).start
  const habits = [
    { id: 'h-invocations', name: 'Invocations', category: 'Spirituel', kind: 'good', period: 'day', mode: 'counter', target: 200, unit: 'invocations' },
    { id: 'h-istighfar', name: 'Demande de pardon (Istighfar)', category: 'Spirituel', kind: 'good', period: 'week', mode: 'counter', target: 1000, unit: 'invocations' },
    { id: 'h-sport', name: 'Salle de sport', category: 'Santé', kind: 'good', period: 'week', mode: 'check_duration', target: 3, unit: 'séances' },
    { id: 'h-lecture', name: 'Lire', category: 'Apprentissage', kind: 'good', period: 'day', mode: 'duration', target: 60, unit: 'minutes' },
    { id: 'h-tiktok', name: 'Temps sur TikTok', category: 'Écrans', kind: 'bad', period: 'day', mode: 'duration', target: 30, unit: 'minutes' },
    { id: 'h-dhikr-mois', name: 'Invocations (objectif mensuel)', category: 'Spirituel', kind: 'good', period: 'month', mode: 'counter', target: 5000, unit: 'invocations' },
  ]
  const E = (habitId, offsetFromToday, patch) => ({ id: uid() + Math.random().toString(36).slice(2, 6), habitId, date: addDays(t, offsetFromToday), value: 0, durationMin: 0, checked: false, ...patch })
  const entries = [
    // Invocations aujourd'hui + hier (+100 aujourd'hui, +200 hier → dépassé pour le jour, on met 120 hier / 80 ajd pour démo en cours)
    E('h-invocations', 0, { value: 100 }), E('h-invocations', -1, { value: 200 }), E('h-invocations', -2, { value: 150 }),
    // Istighfar semaine : +100 lundi, +200 mardi, +50 mercredi (relatif au début de semaine)
    ...[100, 200, 50, 150].map((v, i) => ({ id: uid() + i, habitId: 'h-istighfar', date: addDays(weekStart, i), value: v, durationMin: 0, checked: false })),
    // Sport : 2 séances cette semaine avec durées
    E('h-sport', 0, { checked: true, durationMin: 75 }), E('h-sport', -2, { checked: true, durationMin: 60 }), E('h-sport', -4, { checked: true, durationMin: 45 }),
    // Lecture aujourd'hui 1h, hier 30 min
    E('h-lecture', 0, { durationMin: 60 }), E('h-lecture', -1, { durationMin: 30 }), E('h-lecture', -3, { durationMin: 45 }),
    // TikTok aujourd'hui 45 min (dépasse la limite 30), hier 20 min
    E('h-tiktok', 0, { durationMin: 45 }), E('h-tiktok', -1, { durationMin: 20 }), E('h-tiktok', -2, { durationMin: 25 }),
    // Dhikr mensuel : quelques contributions ce mois
    E('h-dhikr-mois', -1, { value: 500 }), E('h-dhikr-mois', -3, { value: 300 }), E('h-dhikr-mois', -6, { value: 200 }),
  ]
  return { habits, entries }
}
