import React from "react";
import { TouchableOpacity, Text, Animated, View } from "react-native";
import { colors } from "../styles/gameStyles";

/**
 * LetterTile component for individual letter selection with ornate wooden styling
 * @param {Object} props - Component props
 * @param {string} props.letter - The letter to display
 * @param {boolean} props.isSelected - Whether the tile is selected
 * @param {function} props.onPress - Function to call when tile is pressed
 * @param {boolean} props.disabled - Whether the tile is disabled
 */
const LetterTile = ({ letter, isSelected, onPress, disabled = false }) => {
  const scaleAnim = React.useRef(new Animated.Value(1)).current;
  const glowOpacity = React.useRef(new Animated.Value(0)).current;
  const glowScale = React.useRef(new Animated.Value(0.9)).current;

  // Handle press animation
  const handlePress = () => {
    if (disabled) return;

    // Scale animation for feedback
    Animated.sequence([
      Animated.timing(scaleAnim, {
        toValue: 0.95,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start();

    onPress && onPress(letter);
  };

  const onPressIn = () => {
    if (disabled) return;
    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: 0.96,
        useNativeDriver: true,
        friction: 8,
        tension: 120,
      }),
      Animated.timing(glowOpacity, {
        toValue: 1,
        duration: 120,
        useNativeDriver: true,
      }),
      Animated.spring(glowScale, {
        toValue: 1.05,
        useNativeDriver: true,
        friction: 8,
        tension: 120,
      }),
    ]).start();
  };

  const onPressOut = () => {
    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: 1,
        useNativeDriver: true,
        friction: 8,
        tension: 120,
      }),
      Animated.timing(glowOpacity, {
        toValue: isSelected ? 1 : 0,
        duration: 160,
        useNativeDriver: true,
      }),
      Animated.spring(glowScale, {
        toValue: 1,
        useNativeDriver: true,
        friction: 8,
        tension: 120,
      }),
    ]).start();
  };

  // Pulse the glow when selected
  React.useEffect(() => {
    if (isSelected) {
      glowOpacity.setValue(1);
      const pulse = Animated.loop(
        Animated.sequence([
          Animated.timing(glowScale, {
            toValue: 1.08,
            duration: 600,
            useNativeDriver: true,
          }),
          Animated.timing(glowScale, {
            toValue: 1.0,
            duration: 600,
            useNativeDriver: true,
          }),
        ]),
      );
      pulse.start();
      return () => pulse.stop();
    } else {
      Animated.timing(glowOpacity, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }).start();
    }
  }, [isSelected]);

  return (
    <TouchableOpacity
      onPress={handlePress}
      onPressIn={onPressIn}
      onPressOut={onPressOut}
      disabled={disabled}
      activeOpacity={0.85}
    >
      <Animated.View
        style={[
          {
            width: 65,
            height: 65,
            borderRadius: 12,
            backgroundColor: isSelected
              ? colors.secondaryWood
              : colors.primaryWood,
            borderWidth: 3,
            borderColor: isSelected ? colors.goldAccent : colors.lightWood,
            justifyContent: "center",
            alignItems: "center",
            margin: 6,
            shadowColor: "#000",
            shadowOffset: {
              width: 0,
              height: 4,
            },
            shadowOpacity: 0.4,
            shadowRadius: 5,
            elevation: 8,
            // Wooden texture effect
            // backgroundImage is not supported in RN; using solid themed colors
          },
          disabled && {
            opacity: 0.6,
            backgroundColor: "#696969",
          },
          {
            transform: [{ scale: scaleAnim }],
          },
        ]}
      >
        {/* Purple/Gold glow halo */}
        <Animated.View
          pointerEvents="none"
          style={{
            position: "absolute",
            width: 78,
            height: 78,
            borderRadius: 39,
            backgroundColor: "rgba(230, 209, 79, 0.15)", // gold glow
            shadowColor: colors.goldAccent,
            shadowOffset: { width: 0, height: 0 },
            shadowOpacity: 0.9,
            shadowRadius: 12,
            opacity: glowOpacity,
            transform: [{ scale: glowScale }],
          }}
        />

        {/* Inner ornate border */}
        <View
          style={{
            position: "absolute",
            width: 55,
            height: 55,
            borderRadius: 8,
            borderWidth: 1,
            borderColor: isSelected ? colors.goldAccent : colors.bronzeAccent,
            backgroundColor: "transparent",
          }}
        />

        {/* Letter text with ornate styling */}
        <Text
          style={{
            fontSize: 28,
            fontWeight: "bold",
            color: isSelected ? colors.textGold : colors.textLight,
            textShadowColor: "#000",
            textShadowOffset: { width: 1, height: 1 },
            textShadowRadius: 2,
            fontFamily: "serif", // More traditional font
          }}
        >
          {letter}
        </Text>
      </Animated.View>
    </TouchableOpacity>
  );
};

export default LetterTile;
