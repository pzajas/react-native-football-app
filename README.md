## React Native Football Teams

A lightweight mobile app (Expo + React Native) for building balanced football teams from a list of players. Select who’s playing, set their preferred role and skill, then generate fair teams instantly.

### Features

- Select/deselect players for today’s game
- Add, edit, remove players
- Cycle player role on the list (A → GK → ST → DF → PM → A)
- Ratings supported: S, A, B, C, D
- Generate balanced teams with a fair algorithm (see below)
- Teams view with colored headers per team card
- Players screen sorted A→Z, with iOS-safe scrolling above bottom tabs
- State persisted with AsyncStorage (keeps your list across app restarts)

### Quick start

```bash
npm install
npx expo start
```

Then choose iOS simulator, Android emulator, or open in Expo Go.

### How to use

1. Go to Players tab.
2. Tap a player to toggle Selected; long-press to edit details.
3. Tap the role chip on the right to cycle roles.
4. Switch to Teams tab and press “Generate Teams”. The button enables once 2+ players are selected.

### Data model (simplified)

- Player
  - id: string (e.g., p31)
  - name: string
  - rating: one of S | A | B | C | D
  - role: one of GK | ST | DF | PM | A (any)
  - active: boolean (selected for current game)
  - description: string

### Team generation logic (balanced)

Implemented in `utils/teams.ts`.

- Group players by rating and role
- If there are more goalkeepers than teams, move the weakest GKs to role A
- Shuffle within each group for variety
- Build an ordered list by rating→role
- Assign each next player to:
  - the smallest team (fewest players), and among ties
  - the team with the lowest total “team score” (score derived from rating: S=5, A=4, B=3, C=2, D=1)

This keeps teams close in both size and strength.

### Tech stack

- Expo + React Native + TypeScript
- Navigation: `expo-router` (file-based routing)
- State: `zustand` with `persist` and `AsyncStorage`
- Styling: Tailwind (via NativeWind)

### Project structure (selected)

```text
app/
  (tabs)/_layout.tsx        # Tabs and header wiring
  _layout.tsx               # Stack screens and headers
  (content)/players/...     # Add/edit player screens
screens/
  Home/HomeScreen.tsx       # Teams view (generate teams)
  Explore/ExploreScreen.tsx # Players list (select/sort/toggle roles)
store/
  usePlayersStore.ts        # Zustand store + persistence
utils/
  teams.ts                  # Balanced team generation
  players.ts                # Next player id helper
  ui.ts                     # UI helpers (e.g., team header colors)
types/
  types.ts                  # Shared app types
api/
  data.ts                   # Seed players
```

### iOS fine-tuning

- Players list uses `contentInset` and `scrollIndicatorInsets` so the last item isn’t hidden by bottom tabs and has no extra bottom padding on iOS.

### Scripts

- Start: `npx expo start`
- Reset template (optional): `npm run reset-project`

### Notes

- Players list is currently hardcoded in `api/data.ts` (seed data). Edits are persisted locally.
- “Generate Teams” is disabled until at least two players are selected.
- On the Teams screen, team header backgrounds vary by card index for quick visual distinction.

---

If you plan to extend the app (e.g., match history, sharing teams, exporting), consider adding tests and extracting more utilities from the store into `utils/` for easier testing.
