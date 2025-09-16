# WordLinkCraft - Copilot Instructions

This is a React Native mobile application for a word puzzle game inspired by Amirza gameplay.

## Project Overview
- **Framework**: React Native with Expo
- **Styling**: Tailwind CSS (via tailwind-rn)
- **State Management**: React Hooks (useState, useEffect)
- **Storage**: AsyncStorage for high scores
- **Platform**: iOS and Android compatible

## Key Components
- `App.js` - Main entry point and navigation
- `StartScreen.js` - Game start interface with Play button
- `GameScreen.js` - Main game interface with letter tiles and word formation
- `ResultsScreen.js` - Score display and game results
- `LetterTile.js` - Individual letter selection component
- `WordDisplay.js` - Shows formed words and current word
- `ScoreBoard.js` - Displays score and timer

## Game Mechanics
- 6-8 random letters in circular/grid layout
- Touch-based letter selection (tap/swipe)
- Word validation against local dictionary
- Point scoring based on word length
- 60-second timer per round
- High score tracking with AsyncStorage

## Development Guidelines
- Use functional components with hooks
- Avoid form elements, use touch interactions
- Local JSON dictionary (no external APIs)
- Smooth animations with React Native Animated API
- Responsive design for both iOS and Android
- Clean, modern UI with Tailwind styling

## File Structure
```
/
├── App.js
├── components/
│   ├── LetterTile.js
│   ├── GameScreen.js
│   ├── StartScreen.js
│   ├── ResultsScreen.js
│   ├── WordDisplay.js
│   └── ScoreBoard.js
├── data/
│   └── dictionary.json
├── utils/
│   └── gameLogic.js
└── README.md
```