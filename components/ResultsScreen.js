import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  Animated,
  ImageBackground,
  Alert,
} from "react-native";
import GameButton from "./GameButton";
import soundManager from "../utils/soundManager";
import { submitScoreToLeaderboard } from "./LeaderboardScreen";
import {
  getDifficultyDescription,
  getNextDifficultyThreshold,
} from "../utils/gameLogic";
import { colors, textStyles, containerStyles } from "../styles/gameStyles";

/**
 * ResultsScreen component - Displays game results
 * @param {Object} props - Component props
 * @param {number} props.score - Final game score
 * @param {string[]} props.foundWords - Words found during the game
 * @param {string[]} props.missedWords - Words that could have been found
 * @param {boolean} props.isNewHighScore - Whether this is a new high score
 * @param {number} props.completionPercentage - Percentage of words found
 * @param {string} props.difficulty - Game difficulty level
 * @param {function} props.onPlayAgain - Function to start a new game
 * @param {function} props.onBackToMenu - Function to return to start screen
 * @param {function} props.onShowLeaderboard - Function to show leaderboard
 */
const ResultsScreen = ({
  score,
  foundWords,
  missedWords,
  isNewHighScore,
  completionPercentage = 0,
  difficulty = "basic",
  onPlayAgain,
  onBackToMenu,
  onShowLeaderboard,
}) => {
  const [scoreSubmitted, setScoreSubmitted] = useState(false);
  const fadeAnim = React.useRef(new Animated.Value(0)).current;
  const slideAnim = React.useRef(new Animated.Value(50)).current;

  React.useEffect(() => {
    if (isNewHighScore) {
      soundManager.playSound("highScore");
    } else {
      soundManager.playSound("gameOver");
    }
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 800,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  // Auto-submit score to leaderboard
  useEffect(() => {
    const submitScore = async () => {
      if (score > 0 && !scoreSubmitted) {
        try {
          // Submit just the score number
          const success = await submitScoreToLeaderboard(score);
          setScoreSubmitted(true);

          if (success && isNewHighScore) {
            // Show a subtle success message for high scores
            setTimeout(() => {
              Alert.alert(
                "Score Submitted! 🎉",
                "Your high score has been saved to the leaderboard!",
                [{ text: "Awesome!", style: "default" }],
              );
            }, 1000);
          } else if (success) {
            // Show subtle feedback for regular score submission
            console.log(`Score ${score} submitted successfully to leaderboard`);
          }
        } catch (error) {
          console.error("Failed to submit score:", error);
        }
      }
    };

    submitScore();
  }, [score, isNewHighScore, scoreSubmitted]);

  return (
    <ImageBackground
      source={require("../assets/bg.jpg")}
      style={{
        flex: 1,
        paddingHorizontal: 20,
        justifyContent: "center",
        alignItems: "center",
      }}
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

      <Animated.View
        style={{
          opacity: fadeAnim,
          transform: [{ translateY: slideAnim }],
          width: "100%",
          maxWidth: 400,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {/* Header */}
        <View style={{ alignItems: "center", marginBottom: 24 }}>
          <Text
            style={{
              ...textStyles.ornateTitle,
              fontSize: 42,
              marginBottom: 8,
              fontFamily: "Cinzel_900Black",
            }}
          >
            Game Over!
          </Text>
          {isNewHighScore && (
            <Text
              style={{
                fontSize: 18,
                fontWeight: "bold",
                color: colors.goldAccent,
                backgroundColor: colors.primaryWood,
                paddingHorizontal: 16,
                paddingVertical: 8,
                borderRadius: 12,
                borderWidth: 2,
                borderColor: colors.lightWood,
                textShadowColor: colors.darkWood,
                textShadowOffset: { width: 1, height: 1 },
                textShadowRadius: 2,
              }}
            >
              NEW HIGH SCORE
            </Text>
          )}
        </View>

        {/* Score */}
        <View style={{ marginBottom: 24, alignItems: "center" }}>
          <Text style={{ ...textStyles.ornateSubtitle, marginBottom: 8 }}>
            Final Score
          </Text>
          <Text
            style={{
              fontSize: 64,
              fontWeight: "bold",
              color: isNewHighScore ? colors.goldAccent : colors.bronzeAccent,
              textShadowColor: colors.darkWood,
              textShadowOffset: { width: 2, height: 2 },
              textShadowRadius: 3,
            }}
          >
            {score}
          </Text>
        </View>

        {/* Game Info */}
        <View style={{ width: "100%", marginBottom: 16 }}>
          <View
            style={{
              backgroundColor: "rgba(123, 92, 196, 0.6)",
              borderRadius: 12,
              padding: 16,
              borderWidth: 1,
              borderColor: "rgba(123, 92, 196, 0.4)",
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <View style={{ flex: 1, alignItems: "center" }}>
              <Text
                style={{
                  color: colors.goldAccent,
                  fontSize: 14,
                  fontWeight: "600",
                  marginBottom: 4,
                }}
              >
                Difficulty
              </Text>
              <Text
                style={{
                  color: "white",
                  fontSize: 16,
                  fontWeight: "bold",
                  textTransform: "capitalize",
                }}
              >
                {difficulty}
              </Text>
            </View>

            <View
              style={{
                width: 1,
                height: 40,
                backgroundColor: "rgba(123, 92, 196, 0.4)",
              }}
            />

            <View style={{ flex: 1, alignItems: "center" }}>
              <Text
                style={{
                  color: colors.goldAccent,
                  fontSize: 14,
                  fontWeight: "600",
                  marginBottom: 4,
                }}
              >
                Completion
              </Text>
              <Text
                style={{
                  color: "white",
                  fontSize: 16,
                  fontWeight: "bold",
                }}
              >
                {completionPercentage}%
              </Text>
            </View>
          </View>
        </View>

        {/* Progression Info */}
        {/* {(() => {
          const nextThreshold = getNextDifficultyThreshold(score, score);
          return nextThreshold ? (
            <View style={{ width: "100%", marginBottom: 16 }}>
              <View
                style={{
                  backgroundColor: "rgba(255, 215, 0, 0.6)",
                  borderRadius: 12,
                  padding: 16,
                  borderWidth: 1,
                  borderColor: "rgba(255, 215, 0, 0.3)",
                  alignItems: "center",
                }}
              >
                <Text
                  style={{
                    color: colors.goldAccent,
                    fontSize: 14,
                    fontWeight: "600",
                    marginBottom: 4,
                  }}
                >
                  🎯 Next Challenge
                </Text>
                <Text
                  style={{
                    color: colors.lightText,
                    fontSize: 13,
                    textAlign: "center",
                    marginBottom: 8,
                  }}
                >
                  {nextThreshold.description}
                </Text>
                <View
                  style={{
                    width: "100%",
                    height: 6,
                    backgroundColor: "rgba(123, 92, 196, 0.3)",
                    borderRadius: 3,
                    overflow: "hidden",
                  }}
                >
                  <View
                    style={{
                      width: `${Math.min(
                        100,
                        (score / (score + nextThreshold.pointsNeeded)) * 100,
                      )}%`,
                      height: "100%",
                      backgroundColor: colors.goldAccent,
                    }}
                  />
                </View>
                <Text
                  style={{
                    color: colors.goldAccent,
                    fontSize: 12,
                    marginTop: 4,
                    fontWeight: "600",
                  }}
                >
                  {nextThreshold.pointsNeeded} more points needed
                </Text>
              </View>
            </View>
          ) : (
            <View style={{ width: "100%", marginBottom: 16 }}>
              <View
                style={{
                  backgroundColor: "rgba(255, 215, 0, 0.2)",
                  borderRadius: 12,
                  padding: 16,
                  borderWidth: 1,
                  borderColor: "rgba(255, 215, 0, 0.4)",
                  alignItems: "center",
                }}
              >
                <Text
                  style={{
                    color: colors.goldAccent,
                    fontSize: 16,
                    fontWeight: "bold",
                    textAlign: "center",
                  }}
                >
                  🏆 Master Level Reached!
                </Text>
                <Text
                  style={{
                    color: colors.lightText,
                    fontSize: 13,
                    textAlign: "center",
                    marginTop: 4,
                  }}
                >
                  You've unlocked the highest difficulty level
                </Text>
              </View>
            </View>
          );
        })()} */}

        {/* Action Buttons */}
        <View style={{ gap: 12, marginTop: 8, width: "100%" }}>
          <GameButton
            label="PLAY AGAIN"
            onPress={onPlayAgain}
            variant="success"
            size="lg"
          />
          <GameButton
            label="🏆 VIEW LEADERBOARD"
            onPress={onShowLeaderboard}
            variant="primary"
            size="lg"
          />
          <GameButton
            label="MAIN MENU"
            onPress={onBackToMenu}
            variant="secondary"
            size="lg"
          />
        </View>
      </Animated.View>
    </ImageBackground>
  );
};

export default ResultsScreen;
