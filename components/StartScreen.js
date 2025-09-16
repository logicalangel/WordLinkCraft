import React from "react";
import { View, Text, ImageBackground, Animated } from "react-native";
import { textStyles, colors } from "../styles/gameStyles";
import GameButton from "./GameButton";

const StartScreen = ({ onStartGame, onShowLeaderboard, highScore }) => {
  // Title shimmer to feel alive
  const shimmer = React.useRef(new Animated.Value(0)).current;
  React.useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(shimmer, {
          toValue: 1,
          duration: 2000,
          useNativeDriver: true,
        }),
        Animated.timing(shimmer, {
          toValue: 0,
          duration: 2000,
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, []);
  const shimmerOpacity = shimmer.interpolate({
    inputRange: [0, 1],
    outputRange: [0.75, 1],
  });

  return (
    <ImageBackground
      source={require("../assets/bg.jpg")}
      style={{ flex: 1 }}
      resizeMode="cover"
    >
      {/* Overlay for readability tuned for purple */}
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

      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          paddingHorizontal: 20,
        }}
      >
        {/* Title / Logo */}
        <View
          style={{
            padding: 25,
            marginBottom: 30,
            alignItems: "center",
          }}
        >
          {/* Glow shadow layer */}
          <Animated.Text
            style={{
              ...textStyles.ornateTitle,
              fontSize: 56,
              color: colors.darkWood,
              textAlign: "center",
              position: "absolute",
              top: 27,
              left: 0,
              right: 0,
              opacity: 0.45,
              letterSpacing: 2,
              fontFamily: "Cinzel_900Black",
            }}
          >
            WORDLINKCRAFT
          </Animated.Text>
          {/* Primary gilded text */}
          <Animated.Text
            style={{
              ...textStyles.ornateTitle,
              fontSize: 52,
              color: colors.goldAccent,
              textAlign: "center",
              opacity: shimmerOpacity,
              letterSpacing: 2,
              fontFamily: "Cinzel_900Black",
            }}
          >
            WORDLINK CRAFT
          </Animated.Text>

          <Text
            style={{
              fontSize: 16,
              color: colors.textBronze,
              textAlign: "center",
              fontStyle: "italic",
              fontWeight: "600",
              marginTop: 10,
            }}
          >
            Link letters • Craft words • Master language
          </Text>
        </View>

        {/* CTA */}
        <GameButton
          label="START GAME"
          onPress={onStartGame}
          variant="warning"
          size="lx"
          textStyle={{ fontSize: 22, letterSpacing: 2, fontWeight: "800" }}
        />

        {/* Leaderboard Button */}
        <View style={{ marginTop: 20 }}>
          <GameButton
            label="🏆 LEADERBOARD"
            onPress={onShowLeaderboard}
            variant="secondary"
            size="lg"
            textStyle={{ fontSize: 18, letterSpacing: 1, fontWeight: "600" }}
          />
        </View>
      </View>
    </ImageBackground>
  );
};

export default StartScreen;
