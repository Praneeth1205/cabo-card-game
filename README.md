# 🃏 Cabo Card Game

A mobile implementation of the popular **Cabo card game** built with React Native + Expo. Play against AI opponents or pass the phone with friends!

---

## 📱 Screenshots

> _Add screenshots of your app here_

---

## ✨ Features

- 🤖 **VS AI** — Play against 1–3 AI opponents with Easy, Medium, Hard or Mixed difficulty
- 📱 **Pass & Play** — 2–4 players take turns on one device
- 🌐 **Online & Rooms** — Coming soon
- 👀 **Peek Phase** — Each player secretly peeks at 2 cards before the game starts
- 📣 **Call CABO** — Any player can call CABO on their turn
- ✨ **Special Card Abilities** — Peek, Spy, Swap and Spy+Swap
- 🔄 **Rotating Layout** — Current player always shown at the bottom
- 🔊 **Sound Effects** — Card flip, draw, discard, swap, CABO and win/lose sounds
- 🏆 **Game Over Screen** — Full card reveal with scores ranked
- 👤 **Firebase Auth** — Email/password login, guest play, account upgrades
- 📊 **Player Stats** — Games played, won, lost and win rate tracked per user
- 💾 **Persistent Storage** — Stats saved to Firestore

---

## 🎮 How to Play

| Action | Description |
|--------|-------------|
| 👀 Peek | At game start, secretly view 2 of your own cards |
| 🎴 Draw | Draw from the draw pile or take the top discard |
| 🔄 Swap | Swap the drawn card with one of yours, or discard it |
| 📣 CABO | Call CABO when you think you have the lowest score |
| 🏆 Win | Player with the **lowest total** when CABO is called wins |

### Special Cards
| Card | Ability |
|------|---------|
| 7–8 | Peek at one of your own cards |
| 9–10 | Spy on any opponent's card |
| J–Q | Blind swap with any opponent |
| K | Peek an opponent's card then optionally swap |

---

## 🛠 Tech Stack

| Technology | Usage |
|------------|-------|
| React Native | Mobile framework |
| Expo SDK 54 | Development platform |
| Firebase Auth | Authentication |
| Firestore | User profiles & stats |
| AsyncStorage | Auth persistence |
| expo-av | Sound effects |
| React Navigation | Screen navigation |

---

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- Expo CLI
- Firebase project

### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/cabo-card-game.git
cd cabo-card-game

# Install dependencies
npm install

# Set up Firebase config
cp src/firebase/config.example.js src/firebase/config.js
# Fill in your Firebase credentials in config.js
```

### Firebase Setup

1. Go to [console.firebase.google.com](https://console.firebase.google.com)
2. Create a new project
3. Enable **Authentication** → Email/Password + Anonymous
4. Enable **Firestore Database** in test mode
5. Copy your config values into `src/firebase/config.js`

### Firestore Rules

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

### Run the app

```bash
npx expo start
```

Scan the QR code with **Expo Go** on your phone.

---

## 📁 Project Structure

```
cabo-card-game/
├── src/
│   ├── firebase/
│   │   ├── config.js              # Firebase init (gitignored)
│   │   └── config.example.js      # Template for config
│   ├── context/
│   │   └── AuthContext.js         # Auth state + game stats
│   ├── navigation/
│   │   └── AppNavigator.js        # Screen routing
│   ├── screens/
│   │   ├── LoginScreen.js         # Auth screen
│   │   ├── MainScreen.js          # Home + game mode selection
│   │   ├── GameScreen.js          # Main game screen
│   │   ├── ProfileScreen.js       # User profile + stats
│   │   ├── SettingsScreen.js      # App settings
│   │   └── RulesScreen.js         # How to play
│   ├── components/
│   │   └── Card.js                # Animated card component
│   ├── game/
│   │   ├── gameLogic.js           # Deck, scoring, AI logic
│   │   └── gameReducer.js         # Game state management
│   └── utils/
│       └── sounds.js              # Programmatic sound effects
```

---

## 🤖 AI Difficulty

| Level | Behaviour |
|-------|-----------|
| 😊 Easy | Random decisions, calls CABO early |
| 🤔 Medium | Balanced play, tracks some cards |
| 😈 Hard | Optimal play, tracks all known cards |
| 🎲 Mixed | Each AI has a different difficulty |

---

## 🗺 Roadmap

- [x] 1v1 AI game
- [x] 4 player AI game
- [x] Pass & Play multiplayer
- [x] Firebase authentication
- [x] Player stats tracking
- [x] Sound effects
- [ ] Online multiplayer
- [ ] Private room codes
- [ ] Leaderboard
- [ ] Custom player names in Pass & Play
- [ ] App Store / Play Store release

---

## 📄 License

MIT License — feel free to use and modify.

---

## 🙏 Acknowledgements

- Original Cabo card game by Melissa Limes
- Built with [Expo](https://expo.dev) and [Firebase](https://firebase.google.com)
