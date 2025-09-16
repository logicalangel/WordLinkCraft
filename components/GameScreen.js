import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Alert,
  Animated,
  ImageBackground,
} from "react-native";
import GameButton from "./GameButton";
import soundManager from "../utils/soundManager";
import AsyncStorage from "@react-native-async-storage/async-storage";

import LetterTile from "./LetterTile";
import WordDisplay from "./WordDisplay";
import ScoreBoard from "./ScoreBoard";
import { textStyles, layoutStyles, colors } from "../styles/gameStyles";
import {
  generateRandomLetters,
  isValidWord,
  canFormWord,
  calculateWordScore,
  findPossibleWords,
  getHint,
  initializeGameWithAPI,
  fetchWordsFromAPI,
  generateLettersFromWords,
  getDifficultyFromScore,
  getDifficultyDescription,
  getNextDifficultyThreshold,
} from "../utils/gameLogic";

/**
 * GameScreen component - Main game interface (Always online with auto-difficulty)
 * @param {Object} props - Component props
 * @param {function} props.onGameEnd - Function called when game ends
 * @param {number} props.highScore - Current high score
 * @param {function} props.onBackToMenu - Navigate back to Start screen
 * @param {number} props.sessionScore - Current session score for difficulty calculation
 */
const GameScreen = ({
  onGameEnd,
  highScore,
  onBackToMenu,
  sessionScore = 0,
}) => {
  const [letters, setLetters] = useState([]);
  const [selectedLetters, setSelectedLetters] = useState([]);
  const [currentWord, setCurrentWord] = useState("");
  const [foundWords, setFoundWords] = useState([]);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(60);
  const [gameActive, setGameActive] = useState(true);
  const [paused, setPaused] = useState(false);
  const [targetWords, setTargetWords] = useState(null); // Words from API
  const [gameStats, setGameStats] = useState(null); // Game statistics
  const [isLoading, setIsLoading] = useState(false); // Loading state for API
  const [currentDifficulty, setCurrentDifficulty] = useState("basic"); // Auto-determined difficulty

  // Circular board geometry (kept in sync with JSX sizes below)
  const OUTER_DIAMETER = 320;
  const INNER_DIAMETER = 280;
  const TILE_SIZE = 65; // matches LetterTile dimensions
  const CENTER = INNER_DIAMETER / 2; // center of inner circle
  const LETTER_RADIUS = Math.max(0, CENTER - TILE_SIZE / 2 - 8); // slight margin from inner border

  const shakeAnim = useRef(new Animated.Value(0)).current;
  const successAnim = useRef(new Animated.Value(1)).current;
  const pressScale = useRef(new Animated.Value(1)).current;
  const bubbleOpacity = useRef(new Animated.Value(0)).current;
  const bubbleTranslateY = useRef(new Animated.Value(10)).current;
  const [bubbleText, setBubbleText] = useState("");
  const [openFoundSignal, setOpenFoundSignal] = useState(0);

  // Initialize game
  useEffect(() => {
    initializeGame();
  }, []);

  // Timer effect
  useEffect(() => {
    if (!gameActive || timeLeft <= 0 || paused) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          endGame();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [gameActive, timeLeft, paused]);

  const handleBackPress = () => {
    if (gameActive && timeLeft > 0) {
      Alert.alert("Quit game?", "Your current progress will be lost.", [
        { text: "Cancel", style: "cancel" },
        {
          text: "Quit",
          style: "destructive",
          onPress: () => onBackToMenu && onBackToMenu(),
        },
      ]);
    } else {
      onBackToMenu && onBackToMenu();
    }
  };

  const handlePauseToggle = () => {
    if (!gameActive) return; // cannot pause after game ends
    setPaused((p) => !p);
  };

  const initializeGame = async () => {
    setIsLoading(true);

    try {
      // Determine difficulty based on user's score history
      const autoDifficulty = getDifficultyFromScore(sessionScore, highScore);
      setCurrentDifficulty(autoDifficulty);

      console.log(
        `[GameScreen] Auto-determined difficulty: ${autoDifficulty} (session: ${sessionScore}, high: ${highScore})`,
      );

      // Always use API-based initialization with auto-determined difficulty
      const gameSetup = await initializeGameWithAPI(autoDifficulty, 3, 5, 8);

      setLetters(gameSetup.letters);
      setTargetWords(gameSetup.targetWords);
      setGameStats(gameSetup.gameStats);

      console.log(
        `[GameScreen] API game setup complete - ${gameSetup.targetWords.length} target words`,
      );

      // Reset game state
      setSelectedLetters([]);
      setCurrentWord("");
      setFoundWords([]);
      setScore(0);
      setTimeLeft(60);
      setGameActive(true);
      setPaused(false);
    } catch (error) {
      console.error("[GameScreen] Failed to initialize game:", error);

      // Fallback to random letters on error
      const newLetters = generateRandomLetters(8);
      setLetters(newLetters);
      setTargetWords(null);
      setGameStats(null);

      // Reset game state
      setSelectedLetters([]);
      setCurrentWord("");
      setFoundWords([]);
      setScore(0);
      setTimeLeft(60);
      setGameActive(true);
      setPaused(false);

      Alert.alert(
        "Connection Issue",
        "Failed to load words from server. Using offline mode.",
        [{ text: "OK" }],
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleLetterPress = (letter) => {
    if (!gameActive) return;

    const letterIndex = letters.findIndex(
      (l, index) => l === letter && !selectedLetters.includes(index),
    );

    if (letterIndex !== -1) {
      const newSelectedLetters = [...selectedLetters, letterIndex];
      const newCurrentWord = currentWord + letter;

      setSelectedLetters(newSelectedLetters);
      setCurrentWord(newCurrentWord);
    }
  };

  const handleClearWord = () => {
    setSelectedLetters([]);
    setCurrentWord("");
  };

  const handleSubmitWord = () => {
    if (!gameActive || currentWord.length < 3) {
      triggerShakeAnimation();
      return;
    }

    if (!canFormWord(currentWord, letters)) {
      Alert.alert("Invalid", "Cannot form this word with available letters");
      soundManager.playSound("error");
      triggerShakeAnimation();
      return;
    }

    if (!isValidWord(currentWord)) {
      Alert.alert("Invalid Word", `"${currentWord}" is not a valid word`);
      soundManager.playSound("error");
      triggerShakeAnimation();
      return;
    }

    if (foundWords.includes(currentWord.toLowerCase())) {
      Alert.alert("Already Found", `You already found "${currentWord}"`);
      soundManager.playSound("error");
      triggerShakeAnimation();
      return;
    }

    // Valid word found!
    soundManager.playSound("success");
    const wordScore = calculateWordScore(currentWord);
    setFoundWords((prev) => [...prev, currentWord.toLowerCase()]);
    setScore((prev) => prev + wordScore);
    setSelectedLetters([]);
    setCurrentWord("");

    // Animations
    triggerSuccessAnimation();
    showScoreBubble(wordScore);
  };

  const showScoreBubble = (value) => {
    setBubbleText(`+${value}`);
    bubbleOpacity.stopAnimation();
    bubbleTranslateY.stopAnimation();
    bubbleOpacity.setValue(0);
    bubbleTranslateY.setValue(10);
    Animated.parallel([
      Animated.timing(bubbleOpacity, {
        toValue: 1,
        duration: 120,
        useNativeDriver: true,
      }),
      Animated.timing(bubbleTranslateY, {
        toValue: -16,
        duration: 450,
        useNativeDriver: true,
      }),
    ]).start(() => {
      Animated.timing(bubbleOpacity, {
        toValue: 0,
        delay: 200,
        duration: 220,
        useNativeDriver: true,
      }).start();
    });
  };

  const handleHint = () => {
    if (!gameActive || paused) return;

    const hint = getHint(letters, foundWords, targetWords);
    if (hint) {
      Alert.alert("Hint", `Try forming: ${hint.toUpperCase()}`);
      setScore((prev) => Math.max(0, prev - 2)); // Deduct 2 points for hint
    } else {
      Alert.alert("No Hints", "No more hints available!");
    }
  };

  const endGame = async () => {
    setGameActive(false);

    const possibleWords = findPossibleWords(letters, targetWords);
    const missedWords = possibleWords.filter(
      (word) => !foundWords.includes(word.toLowerCase()),
    );

    // Calculate completion percentage
    const completionPercentage =
      possibleWords.length > 0
        ? Math.round((foundWords.length / possibleWords.length) * 100)
        : 0;

    // Check and save high score
    let isNewHighScore = false;
    if (score > highScore) {
      isNewHighScore = true;
      try {
        await AsyncStorage.setItem("highScore", score.toString());
      } catch (error) {
        console.error("Error saving high score:", error);
      }
    }

    onGameEnd({
      score,
      foundWords,
      missedWords,
      isNewHighScore,
      completionPercentage,
      difficulty: currentDifficulty,
      gameStats: gameStats,
      totalPossibleWords: possibleWords.length,
    });
  };

  const triggerShakeAnimation = () => {
    Animated.sequence([
      Animated.timing(shakeAnim, {
        toValue: 10,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(shakeAnim, {
        toValue: -10,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(shakeAnim, {
        toValue: 10,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(shakeAnim, {
        toValue: 0,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const triggerSuccessAnimation = () => {
    Animated.sequence([
      Animated.timing(successAnim, {
        toValue: 1.1,
        duration: 150,
        useNativeDriver: true,
      }),
      Animated.timing(successAnim, {
        toValue: 1,
        duration: 150,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const onPressIn = () => {
    Animated.spring(pressScale, {
      toValue: 0.98,
      useNativeDriver: true,
      friction: 7,
      tension: 90,
    }).start();
  };
  const onPressOut = () => {
    Animated.spring(pressScale, {
      toValue: 1,
      useNativeDriver: true,
      friction: 7,
      tension: 90,
    }).start();
  };

  return (
    <ImageBackground
      source={require("../assets/bg.jpg")}
      style={layoutStyles.screenContainer}
      resizeMode="cover"
    >
      {/* Ornate Overlay */}
      <View
        pointerEvents="none"
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: "rgba(26,16,51,0.55)",
        }}
      />

      {/* Header: Back / Pause */}
      <View
        style={{
          marginTop: 52,
          marginHorizontal: 16,
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <GameButton
          label="BACK"
          onPress={handleBackPress}
          variant="secondary"
          size="sm"
        />

        <GameButton
          label={paused ? "RESUME" : "PAUSE"}
          onPress={handlePauseToggle}
          variant={paused ? "warning" : "secondary"}
          size="sm"
        />
      </View>

      {/* Game Info */}
      {gameStats && (
        <View
          style={{
            marginTop: 8,
            marginHorizontal: 16,
            paddingHorizontal: 12,
            paddingVertical: 6,
            backgroundColor: "rgba(123, 92, 196, 0.2)",
            borderRadius: 8,
            borderWidth: 1,
            borderColor: "rgba(123, 92, 196, 0.4)",
          }}
        >
          <Text
            style={{
              color: colors.goldAccent,
              fontSize: 12,
              textAlign: "center",
              fontWeight: "600",
            }}
          >
            {`Online Mode • ${getDifficultyDescription(
              currentDifficulty,
              Math.max(sessionScore, highScore),
            )} • ${gameStats?.totalWords || 0} possible words`}
          </Text>
        </View>
      )}

      {/* Loading Indicator */}
      {isLoading && (
        <View
          style={{
            marginTop: 16,
            marginHorizontal: 16,
            paddingVertical: 20,
            alignItems: "center",
          }}
        >
          <Text
            style={{
              color: colors.goldAccent,
              fontSize: 16,
              fontWeight: "600",
              marginBottom: 8,
            }}
          >
            Loading words from server...
          </Text>
          <View
            style={{
              width: 200,
              height: 4,
              backgroundColor: "rgba(123, 92, 196, 0.3)",
              borderRadius: 2,
              overflow: "hidden",
            }}
          >
            <Animated.View
              style={{
                width: "100%",
                height: "100%",
                backgroundColor: colors.goldAccent,
                transform: [{ translateX: -100 }],
              }}
            />
          </View>
        </View>
      )}

      {/* Top Timer Bar */}
      <View
        style={{
          height: 8,
          marginTop: 8,
          marginHorizontal: 16,
          borderRadius: 4,
          backgroundColor: "#3B2A6E",
          overflow: "hidden",
          borderWidth: 1,
          borderColor: "#7C5CC4",
        }}
      >
        <View
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: "100%",
            backgroundColor: "#2A1B4A",
            opacity: 0.3,
          }}
        />
        <View
          style={{
            width: `${(timeLeft / 60) * 100}%`,
            height: "100%",
            backgroundColor: colors.goldAccent,
          }}
        />
      </View>

      {/* Score Board */}
      <ScoreBoard score={score} timeLeft={timeLeft} highScore={highScore} />

      {/* Word Display + score bubble */}
      <View
        style={{
          position: "relative",
          alignItems: "center",
          minHeight: 64,
          marginTop: 6,
        }}
      >
        <Animated.View
          style={{
            transform: [{ translateX: shakeAnim }, { scale: successAnim }],
          }}
        >
          <WordDisplay
            currentWord={currentWord}
            foundWords={foundWords}
            onClearWord={handleClearWord}
            externalOpenSignal={openFoundSignal}
          />
        </Animated.View>

        {/* +score bubble */}
        {bubbleText ? (
          <Animated.View
            pointerEvents="none"
            style={{
              position: "absolute",
              top: -2,
              alignSelf: "center",
              paddingHorizontal: 10,
              paddingVertical: 4,
              borderRadius: 14,
              borderWidth: 1,
              borderColor: colors.goldAccent,
              opacity: bubbleOpacity,
              transform: [{ translateY: bubbleTranslateY }],
            }}
          >
            <Text
              style={{
                color: colors.goldAccent,
                fontWeight: "bold",
                fontSize: 16,
                textShadowColor: colors.darkWood,
                textShadowOffset: { width: 1, height: 1 },
                textShadowRadius: 2,
              }}
            >
              {bubbleText}
            </Text>
          </Animated.View>
        ) : null}
      </View>

      {/* Letter Grid - Circular Arrangement */}
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          padding: 20,
        }}
      >
        {/* Ornate circular container */}
        <View
          style={{
            width: OUTER_DIAMETER,
            height: OUTER_DIAMETER,
            borderRadius: OUTER_DIAMETER / 2,
            backgroundColor: colors.primaryWood,
            borderWidth: 6,
            borderColor: colors.lightWood,
            justifyContent: "center",
            alignItems: "center",
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 6 },
            shadowOpacity: 0.4,
            shadowRadius: 10,
            elevation: 15,
          }}
        >
          {/* Inner decorative circle */}
          <View
            style={{
              width: INNER_DIAMETER,
              height: INNER_DIAMETER,
              borderRadius: INNER_DIAMETER / 2,
              backgroundColor: colors.secondaryWood,
              borderWidth: 3,
              borderColor: colors.bronzeAccent,
              justifyContent: "center",
              alignItems: "center",
              position: "relative",
            }}
          >
            {/* Letters arranged in circle */}
            {letters.map((letter, index) => {
              const angleDeg = (index * 360) / letters.length;
              const angleRad = (angleDeg * Math.PI) / 180;
              const x = LETTER_RADIUS * Math.cos(angleRad);
              const y = LETTER_RADIUS * Math.sin(angleRad);

              return (
                <View
                  key={index}
                  style={{
                    position: "absolute",
                    left: INNER_DIAMETER / 2 + x - TILE_SIZE / 2,
                    top: INNER_DIAMETER / 2 + y - TILE_SIZE / 2,
                  }}
                >
                  <LetterTile
                    letter={letter}
                    isSelected={selectedLetters.includes(index)}
                    onPress={() => handleLetterPress(letter)}
                    disabled={!gameActive || paused}
                  />
                </View>
              );
            })}
          </View>
        </View>
      </View>

      {/* Action Buttons - Ornate Style */}
      <View style={[layoutStyles.buttonRow, { zIndex: 2 }]}>
        <Animated.View style={{ transform: [{ scale: pressScale }] }}>
          <GameButton
            label="CLEAR"
            onPress={handleClearWord}
            variant="danger"
            size="md"
            disabled={!gameActive || paused}
          />
        </Animated.View>

        <Animated.View style={{ transform: [{ scale: pressScale }], flex: 1 }}>
          <GameButton
            label="SUBMIT WORD"
            onPress={handleSubmitWord}
            variant="primary"
            size="md"
            disabled={!gameActive || paused || currentWord.length < 3}
            style={{ flex: 1 }}
          />
        </Animated.View>

        <Animated.View style={{ transform: [{ scale: pressScale }] }}>
          <GameButton
            label="HINT"
            onPress={handleHint}
            variant="warning"
            size="md"
            disabled={!gameActive || paused}
          />
        </Animated.View>
      </View>

      {/* Bottom-right floating Found button (opens Found Words modal) */}
      <View style={{ position: "absolute", right: 16, bottom: 96, zIndex: 3 }}>
        <TouchableOpacity
          onPress={() => setOpenFoundSignal((v) => v + 1)}
          disabled={paused}
          activeOpacity={0.9}
          style={{
            paddingVertical: 8,
            paddingHorizontal: 12,
            borderRadius: 16,
            backgroundColor: colors.secondaryWood,
            borderWidth: 2,
            borderColor: colors.lightWood,
            opacity: paused ? 0.6 : 1,
          }}
        >
          <Text style={{ ...textStyles.ornateButton, fontSize: 12 }}>
            FOUND ({foundWords.length})
          </Text>
        </TouchableOpacity>
      </View>

      {/* Pause Overlay */}
      {paused && (
        <View
          pointerEvents="auto"
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: "rgba(0,0,0,0.45)",
            justifyContent: "center",
            alignItems: "center",
            padding: 24,
          }}
        >
          <View
            style={{
              backgroundColor: colors.primaryWood,
              borderRadius: 20,
              padding: 24,
              borderWidth: 3,
              borderColor: colors.lightWood,
              width: "85%",
              alignItems: "center",
            }}
          >
            <Text style={{ ...textStyles.ornateTitle, marginBottom: 16 }}>
              Paused
            </Text>
            <Text
              style={{
                ...textStyles.ornateBody,
                opacity: 0.9,
                marginBottom: 24,
                textAlign: "center",
              }}
            >
              Take a breather. Your timer is paused.
            </Text>
            <View style={{ flexDirection: "row", gap: 12 }}>
              <GameButton
                label="RESUME"
                onPress={handlePauseToggle}
                variant="success"
                size="md"
              />
              <GameButton
                label="MAIN MENU"
                onPress={handleBackPress}
                variant="danger"
                size="md"
              />
            </View>
          </View>
        </View>
      )}
    </ImageBackground>
  );
};

export default GameScreen;
