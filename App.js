import React, { useState, useEffect } from "react";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { Platform } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Application from "expo-application";
import * as Device from "expo-device";
import {
  useFonts as useCinzel,
  Cinzel_700Bold,
  Cinzel_900Black,
} from "@expo-google-fonts/cinzel";
import soundManager from "./utils/soundManager";
import DynamicPixels from "@dynamicpixels/typescript";
import StartScreen from "./components/StartScreen";
import GameScreen from "./components/GameScreen";
import ResultsScreen from "./components/ResultsScreen";
import LeaderboardScreen from "./components/LeaderboardScreen";

DynamicPixels.Setup("deo21b", "1f6up44w1gmv4l6rkimtpf", false);

// Helper function to generate unique device ID
const generateDeviceId = async () => {
  try {
    // Try to get existing device ID from storage
    let deviceId = await AsyncStorage.getItem("deviceId");

    if (!deviceId) {
      // Generate new device ID using device info
      const installationId = Application.getInstallationIdAsync
        ? await Application.getInstallationIdAsync()
        : null;

      const deviceInfo = {
        brand: Device.brand || "unknown",
        modelName: Device.modelName || "unknown",
        osName: Device.osName || Platform.OS,
        osVersion: Device.osVersion || "unknown",
        platform: Platform.OS,
      };

      // Create unique ID combining installation ID and device info
      const uniqueString =
        installationId ||
        `${deviceInfo.platform}-${deviceInfo.brand}-${
          deviceInfo.modelName
        }-${Date.now()}-${Math.random()}`;

      // Generate a hash-like ID (using simple base64 alternative)
      deviceId = uniqueString
        .split("")
        .map((char) => char.charCodeAt(0).toString(16))
        .join("")
        .replace(/[^a-zA-Z0-9]/g, "")
        .substring(0, 16);

      // Store it for future use
      await AsyncStorage.setItem("deviceId", deviceId);
    }

    return deviceId;
  } catch (error) {
    console.error("Failed to generate device ID:", error);
    // Fallback device ID
    const fallbackId = `${Platform.OS}-${Date.now()}-${Math.random()}`
      .split("")
      .map((char) => char.charCodeAt(0).toString(16))
      .join("")
      .replace(/[^a-zA-Z0-9]/g, "")
      .substring(0, 16);

    try {
      await AsyncStorage.setItem("deviceId", fallbackId);
    } catch (storageError) {
      console.error("Failed to store fallback device ID:", storageError);
    }
    return fallbackId;
  }
};

/**
 * Main App component - Entry point for the Word Puzzle Game
 * Manages navigation between different screens and high score persistence
 */
export default function App() {
  const [fontsLoaded] = useCinzel({ Cinzel_700Bold, Cinzel_900Black });
  const [currentScreen, setCurrentScreen] = useState("start"); // 'start', 'game', 'results', 'leaderboard'
  const [highScore, setHighScore] = useState(0);
  const [gameResults, setGameResults] = useState(null);
  const [sessionScore, setSessionScore] = useState(0); // Track session performance

  useEffect(() => {
    // Authentication and device setup on app start
    (async () => {
      try {
        // Get unique device ID
        const deviceId = await generateDeviceId();

        // Check if we have a stored token
        const storedToken = await AsyncStorage.getItem("authToken");

        if (storedToken) {
          // Try to login with stored token
          try {
            const response = await DynamicPixels.Auth.LoginWithToken({
              token: storedToken,
            });

            console.log("Logged in with stored token:", response.user);

            // Optionally refresh/update the token if the response contains a new one
            if (response.token && response.token !== storedToken) {
              await AsyncStorage.setItem("authToken", response.token);
            }
          } catch (tokenError) {
            console.error("Token login failed:", tokenError);

            // Token is invalid, remove it and login as guest
            await AsyncStorage.removeItem("authToken");

            const guestResponse = await DynamicPixels.Auth.LoginAsGuest({
              device_info: {
                device_id: deviceId,
              },
            });

            console.log("Logged in as guest:", guestResponse.user);

            // Store the new token
            if (guestResponse.token) {
              await AsyncStorage.setItem("authToken", guestResponse.token);
            }
          }
        } else {
          // No stored token, login as guest
          const guestResponse = await DynamicPixels.Auth.LoginAsGuest({
            device_info: {
              device_id: deviceId,
            },
          });

          console.log("Logged in as guest:", guestResponse.user);

          // Store the token for future use
          if (guestResponse.token) {
            await AsyncStorage.setItem("authToken", guestResponse.token);
          }
        }
      } catch (error) {
        console.error("Authentication failed:", error);
      }
    })();
  }, []);

  // Load high score on app start
  useEffect(() => {
    loadHighScore();
    soundManager.initializeSounds();
  }, []);

  /**
   * Load high score from AsyncStorage
   */
  const loadHighScore = async () => {
    try {
      const savedHighScore = await AsyncStorage.getItem("highScore");
      if (savedHighScore !== null) {
        setHighScore(parseInt(savedHighScore, 10));
      }
    } catch (error) {
      console.error("Error loading high score:", error);
    }
  };

  /**
   * Start a new game directly (always online mode with auto-difficulty)
   */
  const handleStartGame = () => {
    setCurrentScreen("game");
    setGameResults(null);
  };

  /**
   * Handle game end and navigate to results
   * @param {Object} results - Game results including score, found words, etc.
   */
  const handleGameEnd = async (results) => {
    setGameResults(results);

    // Track session performance
    setSessionScore(results.score);

    // Update high score if needed
    if (results.isNewHighScore) {
      setHighScore(results.score);
    }

    setCurrentScreen("results");
  };

  /**
   * Navigate back to start screen
   */
  const handleBackToMenu = () => {
    setCurrentScreen("start");
    setGameResults(null);
  };

  /**
   * Navigate to leaderboard screen
   */
  const handleShowLeaderboard = () => {
    setCurrentScreen("leaderboard");
  };

  /**
   * Start a new game from results screen
   */
  const handlePlayAgain = () => {
    setCurrentScreen("game");
    setGameResults(null);
  };

  /**
   * Render the appropriate screen based on current state
   */
  const renderCurrentScreen = () => {
    switch (currentScreen) {
      case "start":
        return (
          <StartScreen
            onStartGame={handleStartGame}
            onShowLeaderboard={handleShowLeaderboard}
            highScore={highScore}
          />
        );

      case "game":
        return (
          <GameScreen
            onGameEnd={handleGameEnd}
            highScore={highScore}
            onBackToMenu={handleBackToMenu}
            sessionScore={sessionScore}
          />
        );

      case "results":
        return (
          <ResultsScreen
            score={gameResults?.score || 0}
            foundWords={gameResults?.foundWords || []}
            missedWords={gameResults?.missedWords || []}
            isNewHighScore={gameResults?.isNewHighScore || false}
            completionPercentage={gameResults?.completionPercentage || 0}
            difficulty={gameResults?.difficulty}
            onPlayAgain={handlePlayAgain}
            onBackToMenu={handleBackToMenu}
            onShowLeaderboard={handleShowLeaderboard}
          />
        );

      case "leaderboard":
        return <LeaderboardScreen onBack={handleBackToMenu} />;

      default:
        return (
          <StartScreen
            onStartGame={handleStartGame}
            onShowLeaderboard={handleShowLeaderboard}
            highScore={highScore}
          />
        );
    }
  };

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      {renderCurrentScreen()}
    </SafeAreaProvider>
  );
}
