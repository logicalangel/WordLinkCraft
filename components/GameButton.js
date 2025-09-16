import React, { useRef } from "react";
import {
  Text,
  Pressable,
  Animated,
  ActivityIndicator,
  View,
} from "react-native";
import * as Haptics from "expo-haptics";
import { colors, textStyles, shadows } from "../styles/gameStyles";
import soundManager from "../utils/soundManager";

/**
 * GameButton - Reusable ornate button with purple-gold theme
 * Props:
 *  - label: string (text content)
 *  - onPress: function
 *  - variant: 'primary' | 'secondary' | 'success' | 'warning' | 'danger'
 *  - size: 'sm' | 'md' | 'lg' (affects padding and font size)
 *  - disabled: boolean
 *  - loading: boolean (shows spinner)
 *  - icon: React element (optional leading icon)
 *  - style: additional container style overrides
 */
export default function GameButton({
  label,
  onPress,
  variant = "primary",
  size = "md",
  disabled = false,
  loading = false,
  icon = null,
  style = {},
  textStyle = {},
  testID,
}) {
  const shadowTranslateY = useRef(new Animated.Value(2)).current;
  const frontTranslateY = useRef(new Animated.Value(-4)).current;

  const sizes = {
    sm: { paddingV: 10, paddingH: 16, radius: 12, font: 14 },
    md: { paddingV: 12, paddingH: 24, radius: 12, font: 16 },
    lg: { paddingV: 14, paddingH: 28, radius: 12, font: 18 },
    lx: { paddingV: 18, paddingH: 36, radius: 12, font: 22 },
  };
  const sz = sizes[size] || sizes.md;

  // Color variants for pushable button effect
  const variants = {
    primary: {
      edgeLeft: colors.darkWood, // darker purple
      edgeRight: colors.primaryWood, // base purple
      front: colors.secondaryWood, // lighter purple
      text: colors.textLight,
    },
    secondary: {
      edgeLeft: "#3f3f3fff", // very dark purple
      edgeRight: "#595959ff", // medium purple
      front: colors.primaryWood,
      text: colors.textLight,
    },
    warning: {
      edgeLeft: "#92400E", // dark orange
      edgeRight: "#D97706", // medium orange
      front: colors.warningOrange,
      text: "#1A102D",
    },
    success: {
      edgeLeft: "#14532D", // dark green
      edgeRight: "#16A34A", // medium green
      front: colors.successGreen,
      text: colors.textLight,
    },
    danger: {
      edgeLeft: "#991B1B", // dark red
      edgeRight: "#DC2626", // medium red
      front: colors.dangerRed,
      text: colors.textLight,
    },
  };

  const variantColors = variants[variant] || variants.primary;

  const onPressIn = () => {
    // Light haptic feedback on press
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    // Play click sound
    soundManager.playSound("click");

    Animated.parallel([
      Animated.timing(shadowTranslateY, {
        toValue: 1,
        duration: 34,
        useNativeDriver: true,
      }),
      Animated.timing(frontTranslateY, {
        toValue: -2,
        duration: 34,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const onPressOut = () => {
    Animated.parallel([
      Animated.timing(shadowTranslateY, {
        toValue: 2,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.timing(frontTranslateY, {
        toValue: -4,
        duration: 600,
        useNativeDriver: true,
      }),
    ]).start();
  };

  return (
    <Pressable
      testID={testID}
      disabled={disabled || loading}
      onPress={onPress}
      onPressIn={onPressIn}
      onPressOut={onPressOut}
      style={[
        {
          position: "relative",
          backgroundColor: "transparent",
          padding: 0,
          opacity: disabled || loading ? 0.6 : 1,
        },
        style,
      ]}
    >
      {/* Shadow layer */}
      <Animated.View
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          borderRadius: sz.radius,
          backgroundColor: "rgba(0, 0, 0, 0.25)",
          transform: [{ translateY: shadowTranslateY }],
        }}
      />

      {/* Edge layer with gradient effect */}
      <View
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          borderRadius: sz.radius,
          backgroundColor: variantColors.edgeRight,
          // Simulate gradient by using a darker left edge color as base
        }}
      >
        {/* Left edge darker accent */}
        <View
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            bottom: 0,
            width: "8%",
            backgroundColor: variantColors.edgeLeft,
            borderTopLeftRadius: sz.radius,
            borderBottomLeftRadius: sz.radius,
          }}
        />
        {/* Right edge darker accent */}
        <View
          style={{
            position: "absolute",
            right: 0,
            top: 0,
            bottom: 0,
            width: "8%",
            backgroundColor: variantColors.edgeLeft,
            borderTopRightRadius: sz.radius,
            borderBottomRightRadius: sz.radius,
          }}
        />
      </View>

      {/* Front layer */}
      <Animated.View
        style={{
          borderRadius: sz.radius,
          paddingVertical: sz.paddingV,
          paddingHorizontal: sz.paddingH,
          backgroundColor: variantColors.front,
          transform: [{ translateY: frontTranslateY }],
          ...shadows.medium,
        }}
      >
        {loading ? (
          <ActivityIndicator color={variantColors.text} />
        ) : (
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
            {icon}
            <Text
              style={[
                textStyles.ornateButton,
                { color: variantColors.text, fontSize: sz.font },
                textStyle,
              ]}
            >
              {label}
            </Text>
          </View>
        )}
      </Animated.View>
    </Pressable>
  );
}
