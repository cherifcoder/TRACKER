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
- **Données à zéro à l'installation** (aucune habitude préremplie), réinitialisation complète en un clic, export/import JSON.
- **🔐 Code personnel** : créé à la première connexion (saisie + confirmation, stocké haché SHA-256), à saisir à chaque lancement sur un **clavier aux positions mélangées à chaque touche**.
- **🇫🇷 Traduction automatique EN→FR** des hadiths/citations en anglais (MyMemory), affichée sous l'original.

## 🎯 Logo officiel TRACKER

Squircle émeraude (`#12946E → #108A68`), deux anneaux blancs concentriques, disque central vert foncé (`#064E3B`) avec coche blanche, accent doré (`#FACC15`) à gauche. Lisible de 16 px à l'icône d'accueil.

| Fichier | Usage |
|---|---|
| `src/components/AppLogo.jsx` | `<AppLogo />` — props `size`, `variant="light\|dark\|iconOnly"`, `className` |
| `public/favicon.svg` | **Source officielle** du logo (vectoriel) |
| `public/favicon-32.png` · `apple-touch-icon.png` (180) | Favicons navigateur / iOS |
| `public/icon-192.png` · `icon-512.png` · `icon-maskable-512.png` | PWA (`manifest.webmanifest`) |
| `android/…/drawable/ic_launcher_*.xml` · `mipmap-anydpi-v26/` | Icône adaptative Android (même dessin en vectoriel) |

```jsx
import AppLogo from './components/AppLogo.jsx'
<AppLogo variant="light" size={76} />   // page de connexion (fond émeraude) : icône + TRACKER + sous-titre
<AppLogo variant="dark" size={42} />    // en-tête des écrans internes (fond clair)
<AppLogo variant="iconOnly" size={40} />// avatar / endroit compact : icône seule
```

Régénérer les PNG depuis `favicon.svg` : `npm install -D sharp && node scripts/generate-icons.mjs`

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

## Interface (refonte)

Navigation basse type app mobile : **⌂ Accueil · ◎ Habitudes · ☰ Historique · ★ Succès**

- **Accueil** : uniquement les *bonnes habitudes* — objectifs chiffrés en cours mis en avant (anneaux de progression), succès de la période, autres bonnes habitudes, ✨ Inspiration du jour. Les mauvaises habitudes n'y figurent pas.
- **Habitudes** : toutes les habitudes (bonnes + mauvaises) + filtres + export/import + **📖 Suivi de lecture**.
- **Historique** : bilan de période + journal groupé par jour + séances de lecture.
- **Succès** : objectifs atteints, séries 🔥, statistiques (pages lues, jours actifs…), **💾 Favoris (hors ligne)**.

### Inspiration quotidienne (1×/jour, favoris offline)

- **Coran** : `api.alquran.cloud/v1/ayah/random/editions/quran-uthmani,fr.hamidullah` (arabe + traduction FR + référence).
- **Hadith** : `ummahapi.com/api/hadith/random`, repli `fawazahmed0/hadith-api` (jsDelivr), puis liste locale.
- **Citation de livre** : `recite.onrender.com/random/quote-from-db` (timeout `AbortController`, forme défensive : sans titre de livre → repli `src/data/bookQuotes.json`).
- Date du jour (`YYYY-MM-DD`) vérifiée dans `localStorage` : contenu stable toute la journée, rafraîchissement manuel ⟳ en ligne. Badge source (● En ligne / ◐ Cache / 💾 Local).
- **Favoris** : bouton ♡ sur chaque élément → `localStorage` (`tracker-favorites-v1` + miroir `favorite_book_quotes` pour les livres), consultables et recherchables hors ligne dans l'onglet Succès.

### Suivi de lecture

Livre (titre, auteur, pages totales, **date limite facultative**) + séances (pages, page atteinte, durée). Avec délai : rythme automatique `pages restantes / jours restants` (arrondi supérieur). Sans délai : suivi libre valide, aucun calcul imposé.

## Arborescence

```
2026_12_10__habitB/
├── index.html / capacitor.config.json
├── package.json          # react, vite, tailwindcss, capacitor
├── vite.config.js / tailwind.config.js / postcss.config.js
├── .github/workflows/build-apk.yml
├── android/              # projet Capacitor (APK)
└── src/
    ├── main.jsx / index.css / App.jsx        # navigation basse + pages
    ├── views/            # Dashboard, HabitsPage, HistoryPage, SuccessPage
    ├── components/       # HabitCard, HabitForm, EntryPanel, PeriodSummary,
    │                     # BottomNav, ProgressRing, InspirationSection,
    │                     # FavoritesPanel, BookTracker
    ├── data/             # bookQuotes.json, localInspiration.json (replis offline)
    ├── hooks/            # useHabits, useBooks, useFavorites,
    │                     # useDailyInspiration, useDailyBookQuote
    └── utils/            # date, stats, storage, seed, reading, inspirationApi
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
