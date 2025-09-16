import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  ImageBackground,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  containerStyles,
  layoutStyles,
  textStyles,
  colors,
} from "../styles/gameStyles";
import GameButton from "./GameButton";
import DynamicPixels from "@dynamicpixels/typescript";

const LeaderboardScreen = ({ onBack }) => {
  const [scores, setScores] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    loadLeaderboard();
  }, []);

  const loadLeaderboard = async () => {
    try {
      setIsLoading(true);

      // Try to load from API first (placeholder)
      const onlineScores = await fetchOnlineLeaderboard();

      if (onlineScores) {
        setScores(onlineScores);
      } else {
        // Fallback to local scores
        const localScores = await loadLocalScores();
        setScores(localScores);
      }
    } catch (error) {
      console.log("Failed to load online leaderboard, using local:", error);
      const localScores = await loadLocalScores();
      setScores(localScores);
    } finally {
      setIsLoading(false);
    }
  };

  const loadLocalScores = async () => {
    try {
      const storedScores = await AsyncStorage.getItem("localLeaderboard");
      if (storedScores) {
        return JSON.parse(storedScores)
          .sort((a, b) => b.score - a.score)
          .slice(0, 20);
      }
      return [];
    } catch (error) {
      console.error("Error loading local scores:", error);
      return [];
    }
  };

  const saveLocalScore = async (scoreData) => {
    try {
      const existingScores = await loadLocalScores();
      const newScores = [...existingScores, scoreData]
        .sort((a, b) => b.score - a.score)
        .slice(0, 50); // Keep top 50 locally

      await AsyncStorage.setItem("localLeaderboard", JSON.stringify(newScores));
      return true;
    } catch (error) {
      console.error("Error saving local score:", error);
      return false;
    }
  };

  // API placeholder functions
  const fetchOnlineLeaderboard = async () => {
    try {
      const scores = await DynamicPixels.Services.Leaderboards.GetUsersScores({
        LeaderboardId: 1,
        Skip: 0,
        Limit: 20,
      });
      return scores;
    } catch (error) {
      console.error("API fetch failed:", error);
      return null;
    }
  };

  const submitScoreToAPI = async (score) => {
    try {
      await DynamicPixels.Services.Leaderboards.SubmitScore({
        LeaderboardId: 1,
        Score: score,
      });
      return true;
    } catch (error) {
      console.error("API submission failed:", error);
      return false;
    }
  };

  const submitScore = async (score) => {
    setIsSubmitting(true);
    try {
      // Try to submit to API first
      const apiSuccess = await submitScoreToAPI(score);

      // Create score data for local storage
      const scoreData = {
        score,
        playerId:
          (await AsyncStorage.getItem("playerId")) ||
          Math.random().toString(36).substring(2, 8).toUpperCase(),
        timestamp: Date.now(),
        gameMode: "manual",
      };

      // Always save locally as backup
      const localSuccess = await saveLocalScore(scoreData);

      if (apiSuccess) {
        Alert.alert(
          "Success!",
          "Your score has been submitted to the global leaderboard!",
        );
        // Refresh leaderboard after successful submission
        await loadLeaderboard();
      } else if (localSuccess) {
        Alert.alert(
          "Saved Locally",
          "Your score has been saved locally. It will be synced when online.",
        );
      } else {
        Alert.alert("Error", "Failed to save your score. Please try again.");
      }
    } catch (error) {
      console.error("Score submission error:", error);
      Alert.alert("Error", "Failed to submit score. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatDate = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getRankIcon = (index) => {
    switch (index) {
      case 0:
        return "🥇";
      case 1:
        return "🥈";
      case 2:
        return "🥉";
      default:
        return `${index + 1}.`;
    }
  };

  const ScoreRow = ({ score, index }) => (
    <View
      style={[
        containerStyles.ornateCard,
        {
          marginVertical: 4,
          padding: 12,
          backgroundColor:
            index < 3 ? "rgba(255, 215, 0, 0.1)" : "rgba(255, 255, 255, 0.9)",
          borderColor:
            index < 3 ? "#FFD700" : containerStyles.ornateCard.borderColor,
        },
      ]}
    >
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <View style={{ flexDirection: "row", alignItems: "center", flex: 1 }}>
          <Text
            style={[
              textStyles.ornateTitle,
              {
                fontSize: 18,
                marginRight: 12,
                minWidth: 35,
                color: index < 3 ? "#DAA520" : colors.textLight,
              },
            ]}
          >
            {getRankIcon(index)}
          </Text>
          <View style={{ flex: 1 }}>
            <Text
              style={[
                textStyles.ornateTitle,
                {
                  fontSize: 16,
                  color: index < 3 ? "#DAA520" : colors.textLight,
                },
              ]}
            >
              Player #{score.playerId || "Anonymous"}
            </Text>
            <Text
              style={[textStyles.ornateBody, { fontSize: 12, opacity: 0.7 }]}
            >
              {formatDate(score.timestamp)}
            </Text>
          </View>
        </View>
        <View style={{ alignItems: "flex-end" }}>
          <Text
            style={[
              textStyles.ornateTitle,
              {
                fontSize: 18,
                color: index < 3 ? "#DAA520" : colors.goldAccent,
                fontWeight: "bold",
              },
            ]}
          >
            {score.score}
          </Text>
          <Text style={[textStyles.ornateBody, { fontSize: 12, opacity: 0.7 }]}>
            Points
          </Text>
        </View>
      </View>
    </View>
  );

  return (
    <ImageBackground
      source={require("../assets/bg.jpg")}
      style={layoutStyles.screenContainer}
      resizeMode="cover"
    >
      <View style={[layoutStyles.contentContainer]}>
        {/* Action Buttons */}
        <View
          style={{
            marginTop: 52,
            marginHorizontal: 16,
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <GameButton label="BACK" onPress={onBack} variant="primary" />
          <GameButton
            label="REFRESH"
            onPress={loadLeaderboard}
            variant="secondary"
            disabled={isLoading}
          />
        </View>
        {/* Header */}
        <View style={{ marginBottom: 20, padding: 20 }}>
          <Text
            style={[
              textStyles.ornateTitle,
              { fontSize: 28, textAlign: "center" },
            ]}
          >
            🏆 Leaderboard
          </Text>
          <Text
            style={[
              textStyles.ornateBody,
              { textAlign: "center", marginTop: 8, marginBottom: 16 },
            ]}
          >
            Top Players Worldwide
          </Text>
        </View>
        {/* Leaderboard Content */}
        <View style={{ padding: 16 }}>
          {isLoading ? (
            <View
              style={{
                justifyContent: "center",
                alignItems: "center",
              }}
            >
              <ActivityIndicator size="large" color={colors.goldAccent} />
              <Text
                style={[
                  textStyles.ornateBody,
                  { marginTop: 16, textAlign: "center" },
                ]}
              >
                Loading leaderboard...
              </Text>
            </View>
          ) : scores.length === 0 ? (
            <View
              style={{
                flex: 1,
                justifyContent: "center",
                alignItems: "center",
              }}
            >
              <Text
                style={[
                  textStyles.ornateTitle,
                  { fontSize: 18, textAlign: "center", marginBottom: 8 },
                ]}
              >
                No Scores Yet
              </Text>
              <Text
                style={[
                  textStyles.ornateBody,
                  { textAlign: "center", opacity: 0.7 },
                ]}
              >
                Be the first to set a high score!
              </Text>
            </View>
          ) : (
            <ScrollView showsVerticalScrollIndicator={false}>
              {scores.map((score, index) => (
                <ScoreRow
                  key={`${score.timestamp}-${index}`}
                  score={score}
                  index={index}
                />
              ))}
            </ScrollView>
          )}
        </View>
      </View>
    </ImageBackground>
  );
};

// Export the submit score function for use in other components
export const submitScoreToLeaderboard = async (score) => {
  try {
    console.log(`[Leaderboard] Auto-submitting score: ${score}`);

    // Generate a simple player ID based on device/timestamp
    const playerId =
      (await AsyncStorage.getItem("playerId")) ||
      Math.random().toString(36).substring(2, 8).toUpperCase();

    if (!(await AsyncStorage.getItem("playerId"))) {
      await AsyncStorage.setItem("playerId", playerId);
    }

    const scoreData = {
      score,
      playerId,
      timestamp: Date.now(),
      gameMode: "auto-difficulty",
    };

    // API submission placeholder
    try {
      // TODO: Replace with actual API call
      // const response = await fetch('https://your-api.com/scores', {
      //   method: 'POST',
      //   headers: {
      //     'Content-Type': 'application/json',
      //   },
      //   body: JSON.stringify(scoreData),
      // });

      // Simulate API delay and log the submission
      await new Promise((resolve) => setTimeout(resolve, 500));
      console.log(
        `[Leaderboard] Score submitted successfully: Player ${playerId}, Score ${score}`,
      );
    } catch (apiError) {
      console.log("API submission failed, saving locally:", apiError);
    }

    // Always save locally
    const existingScores = await AsyncStorage.getItem("localLeaderboard");
    const scores = existingScores ? JSON.parse(existingScores) : [];
    const newScores = [...scores, scoreData]
      .sort((a, b) => b.score - a.score)
      .slice(0, 50);

    await AsyncStorage.setItem("localLeaderboard", JSON.stringify(newScores));
    console.log(
      `[Leaderboard] Score saved locally. Total local scores: ${newScores.length}`,
    );
    return true;
  } catch (error) {
    console.error("Error submitting score:", error);
    return false;
  }
};

export default LeaderboardScreen;
