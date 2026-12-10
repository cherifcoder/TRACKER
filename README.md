# TRACKER — Habit & Goal Tracker

Application web de suivi d'habitudes et d'objectifs (React + Vite + Tailwind CSS).
Les données sont sauvegardées automatiquement dans `localStorage` (export / import JSON inclus).

## Fonctionnalités

- **Bonnes habitudes** (lecture, sport, invocations / dhikr, istighfar…) et **mauvaises habitudes** (TikTok, écrans tardifs…) — limite à ne pas dépasser.
- **Objectifs quantitatifs cumulés** par jour / semaine / mois : saisies incrémentales (+100 lundi, +200 mardi…), cumul automatique, barre de progression, écart restant / dépassement, statut « Objectif atteint / En cours / Non atteint ».
- **Fréquence + durée** : cocher les jours effectués (ex. salle de sport 3×/semaine) et saisir la durée (minutes ou `1h15`).
- **Durée** : temps passé aujourd'hui, comparaison à une limite (ex. TikTok < 30 min/jour).
- **Séries (streaks)** pour ancrer les nouvelles habitudes, filtres (Toutes / Bonnes / Mauvaises / Objectifs chiffrés), recherche.
- **CRUD complet**, journal daté par habitude, bilan de fin de période (jour / semaine / mois).
- **Données de démo préremplies**, réinitialisation, export/import JSON.

## 📱 APK Android (téléchargeable depuis GitHub)

👉 **Télécharger l'APK : https://github.com/cherifcoder/TRACKER/releases/latest** → pièce jointe `TRACKER.apk`
(package `com.cherifcoder.tracker`, Android 8.0+, ~4,4 Mo, signature debug — installation directe autorisée requise sur le téléphone : *Paramètres → Sécurité → Sources inconnues*).

Rebuild manuel :

```bash
npm install && npm run build && npx cap sync android
cd android && ./gradlew assembleDebug   # JAVA_HOME = JDK 21 requis (Capacitor 9)
# APK : android/app/build/outputs/apk/debug/app-debug.apk
```

Rebuild automatique : le workflow `.github/workflows/build-apk.yml` (GitHub Actions) rebuilde l'APK à chaque tag `v*…` et l'attache à la Release.

## Démarrer

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # build de production (dossier dist/)
```

## Arborescence

```
2026_12_10__habitB/
├── index.html
├── package.json          # react, vite, tailwindcss
├── vite.config.js / tailwind.config.js / postcss.config.js
├── .gitignore
└── src/
    ├── main.jsx / index.css / App.jsx        # tableau de bord, filtres, stats du jour
    ├── components/
    │   ├── HabitCard.jsx      # carte + progression + ajoute rapide (+50/+100, durée, case à cocher)
    │   ├── HabitForm.jsx      # modal création / modification
    │   ├── EntryPanel.jsx     # journal : saisie datée + détail des contributions
    │   └── PeriodSummary.jsx  # bilan jour / semaine / mois
    ├── hooks/
    │   └── useHabits.js       # état + CRUD + persistance localStorage
    └── utils/
        ├── date.js            # périodes (lun→dim, mois), formatage durées
        ├── stats.js           # cumuls, progression, streaks
        ├── storage.js         # localStorage, uid
        └── seed.js            # données de démo (invocations, istighfar, sport…)
```

## Modèle de données

- **Habitude** : `name, category, kind (good|bad), period (day|week|month), mode (counter|check_duration|duration), target, unit`
- **Saisie** : `habitId, date (YYYY-MM-DD), value (compteur), durationMin, checked`

## Git / GitHub — pousser sur https://github.com/cherifcoder/TRACKER.git

### Option A — dépôt déjà créé sur GitHub (github.com → New repository → `TRACKER`)

Depuis ce dossier :

```bash
cd C:\Users\USER\Documents\Dev\2026_12_10__habitB
echo "# TRACKER" >> README.md
git init
git add README.md
git commit -m "first commit"
git branch -M main
git remote add origin https://github.com/cherifcoder/TRACKER.git
git push -u origin main
```

> Si le premier commit doit contenir **tout le code** (cas de ce projet) : remplacez `git add README.md` par `git add .` avant le commit.
> Conflit d'authentification au push ? Utilisez un **Personal Access Token (fine-grained, Contents: Read and write)** comme mot de passe, ou connectez-vous via Git Credential Manager (`git credential-manager`), ou en SSH : `git remote set-url origin git@github.com:cherifcoder/TRACKER.git`.

### Option B — via GitHub CLI (`gh`, si installé)

```bash
# https://cli.github.com/  →  gh auth login
cd C:\Users\USER\Documents\Dev\2026_12_10__habitB
git init
git add .
git commit -m "feat: Habit & Goal Tracker (React + Vite + Tailwind)"
git branch -M main
gh repo create cherifcoder/TRACKER --private --source=. --remote=origin --push
# variante publique : retirer --private
```

Suivi ensuite : `git status`, `git add .`, `git commit -m "..."`, `git push`.
