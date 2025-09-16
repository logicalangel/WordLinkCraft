import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Modal,
  Animated,
} from "react-native";
import { colors, textStyles } from "../styles/gameStyles";

/**
 * WordDisplay component shows current word being formed and found words
 * @param {Object} props - Component props
 * @param {string} props.currentWord - Currently formed word
 * @param {string[]} props.foundWords - Array of found words
 * @param {function} props.onClearWord - Function to clear current word
 */
const WordDisplay = ({
  currentWord,
  foundWords,
  onClearWord,
  externalOpenSignal = 0,
}) => {
  const [modalVisible, setModalVisible] = React.useState(false);
  const fadeAnim = React.useRef(new Animated.Value(0)).current;
  const prevSignal = React.useRef(externalOpenSignal);

  const openModal = () => {
    setModalVisible(true);
    fadeAnim.setValue(0);
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 200,
      useNativeDriver: true,
    }).start();
  };
  const closeModal = () => {
    Animated.timing(fadeAnim, {
      toValue: 0,
      duration: 180,
      useNativeDriver: true,
    }).start(() => setModalVisible(false));
  };

  // Open modal when external signal changes
  React.useEffect(() => {
    if (externalOpenSignal !== prevSignal.current) {
      prevSignal.current = externalOpenSignal;
      openModal();
    }
  }, [externalOpenSignal]);
  return (
    <View style={{ padding: 16, position: "relative" }}>
      {/* Found words trigger moved to screen bottom; modal opens by externalOpenSignal */}
      {/* Current Word Display - Ornate Style */}
      <View
        style={{
          padding: 16,
          marginBottom: 16,
          minHeight: 60,
          justifyContent: "center",
          elevation: 8,
        }}
      >
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Text
            style={{
              fontSize: 32,
              fontWeight: "bold",
              color: "#F5DEB3",
              textAlign: "center",
              minHeight: 30,
              letterSpacing: 3,
              textShadowColor: "#5D4037",
              textShadowOffset: { width: 1, height: 1 },
              textShadowRadius: 2,
            }}
          >
            {currentWord || "Select letters and guess a word..."}
          </Text>
          {currentWord && (
            <TouchableOpacity
              onPress={onClearWord}
              style={{
                marginLeft: 12,
                backgroundColor: "#B91C1C",
                borderRadius: 20,
                width: 30,
                height: 30,
                justifyContent: "center",
                alignItems: "center",
                borderWidth: 2,
                borderColor: "#DC2626",
              }}
            >
              <Text
                style={{ color: "#FFFFFF", fontSize: 16, fontWeight: "bold" }}
              >
                ×
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Found Words - Modal trigger moved to floating button above */}

      {/* Modal for Found Words */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="none"
        onRequestClose={closeModal}
      >
        <Animated.View
          style={{
            flex: 1,
            backgroundColor: "rgba(0,0,0,0.45)",
            opacity: fadeAnim,
            justifyContent: "center",
            alignItems: "center",
            padding: 20,
          }}
        >
          <View
            style={{
              backgroundColor: colors.primaryWood,
              borderRadius: 20,
              width: "92%",
              maxHeight: "70%",
              padding: 16,
              borderWidth: 3,
              borderColor: colors.lightWood,
            }}
          >
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 10,
              }}
            >
              <Text style={{ ...textStyles.ornateSubtitle, fontSize: 18 }}>
                Found Words ({foundWords.length})
              </Text>
              <TouchableOpacity
                onPress={closeModal}
                activeOpacity={0.8}
                style={{
                  paddingVertical: 6,
                  paddingHorizontal: 10,
                  borderRadius: 12,
                  backgroundColor: colors.dangerRed,
                  borderWidth: 2,
                  borderColor: colors.lightWood,
                }}
              >
                <Text style={{ ...textStyles.ornateButton, fontSize: 12 }}>
                  CLOSE
                </Text>
              </TouchableOpacity>
            </View>

            {foundWords.length === 0 ? (
              <View
                style={{
                  flex: 1,
                  justifyContent: "center",
                  alignItems: "center",
                  padding: 20,
                }}
              >
                <Text style={{ ...textStyles.ornateBody, opacity: 0.8 }}>
                  No words found yet. Start forming words!
                </Text>
              </View>
            ) : (
              <ScrollView showsVerticalScrollIndicator={false}>
                <View
                  style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}
                >
                  {foundWords.map((word, index) => (
                    <View
                      key={index}
                      style={{
                        backgroundColor: colors.successGreen,
                        borderRadius: 16,
                        paddingHorizontal: 12,
                        paddingVertical: 6,
                        marginBottom: 6,
                      }}
                    >
                      <Text
                        style={{
                          color: "#FFFFFF",
                          fontSize: 14,
                          fontWeight: "600",
                        }}
                      >
                        {word.toUpperCase()}
                      </Text>
                    </View>
                  ))}
                </View>
              </ScrollView>
            )}
          </View>
        </Animated.View>
      </Modal>
    </View>
  );
};

export default WordDisplay;
