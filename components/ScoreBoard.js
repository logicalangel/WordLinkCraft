import React from "react";
import { View, Text } from "react-native";
import { formatTime } from "../utils/gameLogic";
import { colors, textStyles } from "../styles/gameStyles";

/**
 * ScoreBoard component displays current score and timer
 * @param {Object} props - Component props
 * @param {number} props.score - Current game score
 * @param {number} props.timeLeft - Time remaining in seconds
 * @param {number} props.highScore - Highest score achieved
 */
const ScoreBoard = ({ score, timeLeft, highScore }) => {
  const isLowTime = timeLeft <= 10;

  return (
    <View
      style={{
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        padding: 16,
        marginHorizontal: 16,
        marginTop: 16,
        elevation: 10,
      }}
    >
      {/* Score Display */}
      <View style={{ alignItems: "center" }}>
        <Text
          style={{
            fontSize: 14,
            color: colors.textBronze,
            fontWeight: "600",
            marginBottom: 4,
            textShadowColor: colors.darkWood,
            textShadowOffset: { width: 1, height: 1 },
            textShadowRadius: 1,
          }}
        >
          SCORE
        </Text>
        <Text
          style={{
            fontSize: 28,
            fontWeight: "bold",
            color: colors.textLight,
            textShadowColor: colors.darkWood,
            textShadowOffset: { width: 1, height: 1 },
            textShadowRadius: 2,
          }}
        >
          {score}
        </Text>
      </View>

      {/* Timer Display */}
      <View style={{ alignItems: "center" }}>
        <Text
          style={{
            fontSize: 14,
            color: colors.textBronze,
            fontWeight: "600",
            marginBottom: 4,
            textShadowColor: colors.darkWood,
            textShadowOffset: { width: 1, height: 1 },
            textShadowRadius: 1,
          }}
        >
          TIME
        </Text>
        <Text
          style={{
            fontSize: 28,
            fontWeight: "bold",
            color: isLowTime ? colors.dangerRed : colors.textLight,
            textShadowColor: colors.darkWood,
            textShadowOffset: { width: 1, height: 1 },
            textShadowRadius: 2,
          }}
        >
          {formatTime(timeLeft)}
        </Text>
      </View>

      {/* High Score Display */}
      <View style={{ alignItems: "center" }}>
        <Text
          style={{
            fontSize: 14,
            color: colors.textBronze,
            fontWeight: "600",
            marginBottom: 4,
            textShadowColor: colors.darkWood,
            textShadowOffset: { width: 1, height: 1 },
            textShadowRadius: 1,
          }}
        >
          BEST
        </Text>
        <Text
          style={{
            fontSize: 28,
            fontWeight: "bold",
            color: colors.successGreen,
            textShadowColor: colors.darkWood,
            textShadowOffset: { width: 1, height: 1 },
            textShadowRadius: 2,
          }}
        >
          {highScore}
        </Text>
      </View>
    </View>
  );
};

export default ScoreBoard;
