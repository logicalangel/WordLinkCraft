import React, { useState } from "react";
import { View, Text, TouchableOpacity, Alert } from "react-native";
import { textStyles, layoutStyles, colors } from "../styles/gameStyles";
import GameButton from "./GameButton";

/**
 * GameModeSelector component - Allows users to choose game mode and difficulty
 * @param {Object} props - Component props
 * @param {function} props.onStartGame - Function called when starting game
 * @param {function} props.onBack - Function called when going back
 */
const GameModeSelector = ({ onStartGame, onBack }) => {
  const [selectedMode, setSelectedMode] = useState("offline"); // "offline" or "api"
  const [selectedDifficulty, setSelectedDifficulty] = useState("basic"); // "basic", "intermiddate", "hard"

  const handleStartGame = () => {
    if (!selectedMode || !selectedDifficulty) {
      Alert.alert(
        "Selection Required",
        "Please select both game mode and difficulty level.",
      );
      return;
    }

    const useAPI = selectedMode === "api";

    if (useAPI) {
      Alert.alert(
        "API Mode",
        "This will fetch words from the server. Make sure you have an internet connection.",
        [
          { text: "Cancel", style: "cancel" },
          {
            text: "Continue",
            onPress: () => onStartGame(selectedDifficulty, useAPI),
          },
        ],
      );
    } else {
      onStartGame(selectedDifficulty, useAPI);
    }
  };

  const ModeOption = ({ mode, title, description, disabled = false }) => (
    <TouchableOpacity
      style={[
        {
          backgroundColor:
            selectedMode === mode
              ? "rgba(123, 92, 196, 0.3)"
              : "rgba(255, 255, 255, 0.1)",
          borderWidth: 2,
          borderColor:
            selectedMode === mode
              ? colors.goldAccent
              : "rgba(123, 92, 196, 0.4)",
          borderRadius: 12,
          padding: 16,
          marginVertical: 8,
          opacity: disabled ? 0.5 : 1,
        },
      ]}
      onPress={() => !disabled && setSelectedMode(mode)}
      disabled={disabled}
    >
      <Text
        style={[
          textStyles.body,
          {
            color: selectedMode === mode ? colors.goldAccent : colors.lightText,
            fontWeight: selectedMode === mode ? "bold" : "normal",
            fontSize: 16,
            marginBottom: 4,
          },
        ]}
      >
        {title} {disabled && "(Coming Soon)"}
      </Text>
      <Text
        style={[
          textStyles.body,
          {
            color: colors.lightText,
            fontSize: 12,
            opacity: 0.8,
          },
        ]}
      >
        {description}
      </Text>
    </TouchableOpacity>
  );

  const DifficultyOption = ({ difficulty, title, description, wordLength }) => (
    <TouchableOpacity
      style={[
        {
          backgroundColor:
            selectedDifficulty === difficulty
              ? "rgba(123, 92, 196, 0.3)"
              : "rgba(255, 255, 255, 0.1)",
          borderWidth: 2,
          borderColor:
            selectedDifficulty === difficulty
              ? colors.goldAccent
              : "rgba(123, 92, 196, 0.4)",
          borderRadius: 12,
          padding: 16,
          marginVertical: 6,
        },
      ]}
      onPress={() => setSelectedDifficulty(difficulty)}
    >
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <View style={{ flex: 1 }}>
          <Text
            style={[
              textStyles.body,
              {
                color:
                  selectedDifficulty === difficulty
                    ? colors.goldAccent
                    : colors.lightText,
                fontWeight:
                  selectedDifficulty === difficulty ? "bold" : "normal",
                fontSize: 16,
                marginBottom: 4,
              },
            ]}
          >
            {title}
          </Text>
          <Text
            style={[
              textStyles.body,
              {
                color: colors.lightText,
                fontSize: 12,
                opacity: 0.8,
              },
            ]}
          >
            {description}
          </Text>
        </View>
        <Text
          style={[
            textStyles.body,
            {
              color: colors.goldAccent,
              fontSize: 14,
              fontWeight: "600",
            },
          ]}
        >
          {wordLength}
        </Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <View
      style={[
        layoutStyles.screenContainer,
        { backgroundColor: "rgba(26,16,51,0.95)" },
      ]}
    >
      <View style={[layoutStyles.contentContainer, { paddingHorizontal: 20 }]}>
        {/* Header */}
        <View style={{ marginTop: 60, marginBottom: 30, alignItems: "center" }}>
          <Text
            style={[
              textStyles.title,
              { color: colors.goldAccent, marginBottom: 8 },
            ]}
          >
            Game Setup
          </Text>
          <Text
            style={[
              textStyles.body,
              { color: colors.lightText, textAlign: "center" },
            ]}
          >
            Choose your game mode and difficulty level
          </Text>
        </View>

        {/* Game Mode Selection */}
        <View style={{ marginBottom: 30 }}>
          <Text
            style={[
              textStyles.subtitle,
              { color: colors.goldAccent, marginBottom: 12, fontSize: 18 },
            ]}
          >
            Game Mode
          </Text>

          <ModeOption
            mode="offline"
            title="Offline Mode"
            description="Use local dictionary with 1,980 words. Works without internet connection."
          />

          <ModeOption
            mode="api"
            title="Online Mode"
            description="Fetch fresh words from server. Requires internet connection."
            disabled={false} // Set to true if API is not yet implemented
          />
        </View>

        {/* Difficulty Selection */}
        <View style={{ marginBottom: 30 }}>
          <Text
            style={[
              textStyles.subtitle,
              { color: colors.goldAccent, marginBottom: 12, fontSize: 18 },
            ]}
          >
            Difficulty Level
          </Text>

          <DifficultyOption
            difficulty="basic"
            title="Basic"
            description="Shorter words, easier to find"
            wordLength="3-4 letters"
          />

          <DifficultyOption
            difficulty="intermiddate"
            title="Intermediate"
            description="Medium-length words, moderate challenge"
            wordLength="5-6 letters"
          />

          <DifficultyOption
            difficulty="hard"
            title="Hard"
            description="Longer words, maximum challenge"
            wordLength="7+ letters"
          />
        </View>

        {/* Action Buttons */}
        <View style={{ marginTop: "auto", marginBottom: 40 }}>
          <GameButton
            label="START GAME"
            onPress={handleStartGame}
            variant="primary"
            size="lg"
            style={{ marginBottom: 12 }}
          />

          <GameButton
            label="BACK"
            onPress={onBack}
            variant="secondary"
            size="md"
          />
        </View>
      </View>
    </View>
  );
};

export default GameModeSelector;
