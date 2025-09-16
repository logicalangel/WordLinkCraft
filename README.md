# WordLinkCraft

A React Native mobile application for a word puzzle game inspired by Amirza gameplay. Form words from a set of random letters within a time limit to score points!

## � Design & Architecture

### Ornate Button System

WordLinkCraft features a reusable ornate button system with an Arabic/Persian architectural theme:

- **Consistent Styling**: All buttons use shared styles from `/styles/gameStyles.js`
- **Button Variants**: Primary, Secondary, Warning, Success, and Danger themes
- **Ornate Theme**: Wooden textures, bronze borders, and traditional shadows
- **Flexible Layout**: Configurable flex ratios for different button sizes

```javascript
// Example button usage
<TouchableOpacity
  style={createOrnateButton("primary", 2)}
  onPress={handleAction}
>
  <Text style={textStyles.ornateButton}>SUBMIT WORD</Text>
</TouchableOpacity>
```

See `/docs/BUTTON_STYLES.md` for complete documentation.

### Visual Theme

- **Background**: Custom `bg.jpg` image with ornate overlay for authentic feel
- **Color Palette**: Rich browns, gold accents, and warm beige text
- **Typography**: Bold, ornate text with shadows for traditional feel
- **Layouts**: Circular letter arrangements and decorative containers
- **Animations**: Smooth transitions maintaining ornate aesthetic

## �🎮 Game Features

- **Letter Selection**: Tap letters to form words from 6-8 randomly generated letters
- **Word Validation**: Local dictionary validation with 300+ English words
- **Scoring System**: Points based on word length with bonus points for longer words
- **Timer Challenge**: 60-second rounds to add excitement
- **High Score Tracking**: Local storage of your best scores using AsyncStorage
- **Hint System**: Get hints for possible words (costs 2 points)
- **Smooth Animations**: React Native Animated API for letter selection and feedback

## 📱 Screenshots

The game features three main screens:

- **Start Screen**: Welcome screen with high score display and game instructions
- **Game Screen**: Main gameplay with letter tiles, word display, and score tracking
- **Results Screen**: End game summary with found words, missed words, and final score

## 🚀 Quick Start

### Prerequisites

- Node.js (14 or later)
- npm or yarn
- Expo CLI (`npm install -g expo-cli`)
- Expo Go app on your mobile device (iOS/Android)

### Installation

1. **Clone the repository**

   ```bash
   git clone <repository-url>
   cd wordlinkcraft
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Start the development server**

   ```bash
   npx expo start
   ```

4. **Run on your device**
   - Install Expo Go from the App Store (iOS) or Google Play Store (Android)
   - Scan the QR code displayed in your terminal with Expo Go
   - The app will load on your device

### Alternative: Run on Simulators

- **iOS Simulator**: Press `i` in the terminal after starting Expo
- **Android Emulator**: Press `a` in the terminal after starting Expo
- **Web Browser**: Press `w` in the terminal after starting Expo

## 🎯 How to Play

1. **Start Game**: Tap the "PLAY" button on the start screen
2. **Form Words**: Tap letters in sequence to form valid English words (minimum 3 letters)
3. **Submit Words**: Tap "SUBMIT WORD" to validate and score your word
4. **Beat the Clock**: You have 60 seconds to find as many words as possible
5. **Score Points**:
   - 3 letters = 3 points
   - 4 letters = 5 points (3 + 2 bonus)
   - 5 letters = 7 points (5 + 2 bonus)
   - 6+ letters = 9+ points (length + 3 bonus)
6. **Use Hints**: Tap "HINT" to reveal a possible word (costs 2 points)
7. **Clear Letters**: Tap "CLEAR" to reset your current word selection

## 🏗️ Project Structure

```
wordlinkcraft/
├── App.js                 # Main app component and navigation
├── components/
│   ├── GameScreen.js      # Main game interface
│   ├── StartScreen.js     # Welcome screen
│   ├── ResultsScreen.js   # Game results display
│   ├── LetterTile.js      # Individual letter component
│   ├── WordDisplay.js     # Current word and found words display
│   └── ScoreBoard.js      # Score and timer display
├── data/
│   └── dictionary.json    # Word validation dictionary
├── utils/
│   └── gameLogic.js       # Game mechanics and utilities
├── package.json           # Dependencies and scripts
├── app.json               # Expo configuration
└── babel.config.js        # Babel configuration
```

## 🔧 Technical Details

### Technologies Used

- **React Native**: Cross-platform mobile development
- **Expo**: Development platform and build tools
- **AsyncStorage**: Local data persistence for high scores
- **React Hooks**: State management (useState, useEffect, useRef)
- **Animated API**: Smooth animations and transitions

### Key Components

#### `GameScreen.js`

- Main game logic and state management
- Letter selection and word formation
- Timer countdown and game end handling
- Score calculation and validation

#### `LetterTile.js`

- Individual letter tile with selection states
- Touch animations and feedback
- Visual selection indicators

#### `WordDisplay.js`

- Current word formation display
- Found words collection
- Clear word functionality

#### `gameLogic.js`

- Word validation against dictionary
- Letter generation algorithms
- Scoring system calculations
- Hint generation

### Game Mechanics

#### Letter Generation

- Ensures balanced mix of vowels and consonants
- Uses weighted distribution for better word formation
- Shuffles letters randomly for each game

#### Word Validation

- Checks against local dictionary of 300+ words
- Validates minimum 3-letter requirement
- Ensures word can be formed from available letters
- Prevents duplicate word submissions

#### Scoring Algorithm

```javascript
base_score = word_length;
if (word_length >= 6) bonus = 3;
else if (word_length >= 5) bonus = 2;
else if (word_length >= 4) bonus = 1;
final_score = base_score + bonus;
```

## 🎨 Design Features

- **Modern UI**: Clean, minimalist design with intuitive controls
- **Responsive Layout**: Works on various screen sizes
- **Visual Feedback**: Animations for letter selection, word submission, and game states
- **Color Coding**: Different colors for selected letters, found words, and game states
- **Accessibility**: High contrast colors and clear typography

## 🔧 Customization

### Adding More Words

Edit `data/dictionary.json` to add more words to the game dictionary:

```json
["cat", "dog", "elephant", "your_new_word"]
```

### Adjusting Game Settings

Modify constants in `components/GameScreen.js`:

- `setTimeLeft(60)`: Change game duration
- `generateRandomLetters(8)`: Change number of letters
- Letter generation logic in `utils/gameLogic.js`

### Styling Changes

Update component styles directly in each component file. The app uses React Native's StyleSheet API with inline styles for maintainability.

## 📱 Platform Compatibility

- **iOS**: Fully compatible with iOS 11+
- **Android**: Compatible with Android 7.0+ (API level 24+)
- **Web**: Basic web support through Expo
- **No Native Code**: Runs entirely on React Native/JavaScript

## 🐛 Troubleshooting

### Common Issues

1. **Metro bundler port conflict**

   - The app will automatically suggest using an alternative port
   - Or manually stop other React Native/Expo processes

2. **Simulator not opening**

   - Ensure Xcode (iOS) or Android Studio (Android) is properly installed
   - Try restarting the Expo development server

3. **App not loading on device**
   - Ensure your device and computer are on the same network
   - Restart the Expo Go app and rescan the QR code

### Performance Tips

- The app uses React Native's built-in performance optimizations
- Animations use `useNativeDriver` for smooth performance
- Word validation is optimized for fast lookup

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/new-feature`)
3. Commit your changes (`git commit -am 'Add new feature'`)
4. Push to the branch (`git push origin feature/new-feature`)
5. Create a Pull Request

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

## 🎉 Acknowledgments

- Inspired by word puzzle games like Amirza
- Built with React Native and Expo for cross-platform compatibility
- Uses a curated dictionary of common English words

---

**Enjoy playing WordLinkCraft!** 🎮✨
