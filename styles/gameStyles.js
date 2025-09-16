/**
 * Shared Game Styles for WordLinkCraft
 * Ornate Arabic/Persian architectural theme
 */

// Color Palette
export const colors = {
  // Primary Purples
  primaryWood: "#4B2E83", // Deep royal purple as primary surface
  secondaryWood: "#5B3EA6", // Secondary purple surface
  lightWood: "#7C5CC4", // Lighter purple for borders/highlights
  darkWood: "#2A1B4A", // Very dark purple for shadows/text shadow

  // Background overlays tuned for purple image
  backgroundDark: "#1A1033",
  backgroundDarker: "#120A24",

  // Text Colors (soft warm neutrals to contrast purple)
  textLight: "#EFE7FF", // very light lavender
  textGold: "#E6D14F", // warm gold highlight
  textBronze: "#CBB8F9", // soft lavender/bronze

  // Accent Colors
  goldAccent: "#E6D14F",
  bronzeAccent: "#9F7AEA", // lavender accent
  copperAccent: "#D946EF", // magenta/pink accent

  // Action Colors
  successGreen: "#22C55E", // emerald green works well on purple
  warningOrange: "#F59E0B", // amber for warnings
  dangerRed: "#EF4444", // soft red
};

// Shadow Styles
export const shadows = {
  small: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 5,
  },
  medium: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 6,
    elevation: 8,
  },
  large: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.5,
    shadowRadius: 10,
    elevation: 12,
  },
};

// Text Styles
export const textStyles = {
  ornateTitle: {
    fontSize: 32,
    fontWeight: "bold",
    color: colors.textLight,
    textAlign: "center",
    textShadowColor: colors.darkWood,
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 3,
    letterSpacing: 2,
  },
  ornateSubtitle: {
    fontSize: 22,
    fontWeight: "bold",
    color: colors.textLight,
    textAlign: "center",
    textShadowColor: colors.darkWood,
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  ornateButton: {
    fontSize: 16,
    fontWeight: "bold",
    textAlign: "center",
    color: colors.textLight,
    letterSpacing: 1,
    textShadowColor: colors.darkWood,
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  ornateBody: {
    fontSize: 16,
    color: colors.textLight,
    textShadowColor: colors.darkWood,
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 1,
  },
};

// Container Styles
export const containerStyles = {
  ornatePanel: {
    backgroundColor: colors.primaryWood,
    borderRadius: 20,
    padding: 20,
    borderWidth: 3,
    borderColor: colors.lightWood,
    ...shadows.medium,
  },
  ornateCard: {
    backgroundColor: colors.primaryWood,
    borderRadius: 16,
    padding: 16,
    borderWidth: 2,
    borderColor: colors.lightWood,
    ...shadows.small,
  },
  ornateContainer: {
    backgroundColor: colors.secondaryWood,
    borderRadius: 25,
    padding: 24,
    borderWidth: 4,
    borderColor: colors.bronzeAccent,
    ...shadows.large,
  },
};

// Button Styles
export const createOrnateButton = (variant = "primary", flex = 1) => {
  const variants = {
    primary: {
      backgroundColor: colors.primaryWood,
      borderColor: colors.lightWood,
    },
    secondary: {
      backgroundColor: colors.secondaryWood,
      borderColor: colors.bronzeAccent,
    },
    warning: {
      backgroundColor: colors.warningOrange,
      borderColor: colors.copperAccent,
    },
    success: {
      backgroundColor: colors.successGreen,
      borderColor: colors.lightWood,
    },
    danger: {
      backgroundColor: colors.dangerRed,
      borderColor: colors.lightWood,
    },
  };

  return {
    backgroundColor: variants[variant].backgroundColor,
    borderColor: variants[variant].borderColor,
    borderRadius: 25,
    paddingVertical: 14,
    paddingHorizontal: 24,
    flex,
    borderWidth: 3,
    alignItems: "center",
    justifyContent: "center",
    ...shadows.medium,
  };
};

// Special Effects
export const decorativeElements = {
  innerBorder: {
    position: "absolute",
    top: 6,
    left: 6,
    right: 6,
    bottom: 6,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: colors.goldAccent,
    opacity: 0.6,
  },
  goldHighlight: {
    position: "absolute",
    top: 3,
    left: 3,
    right: 3,
    height: 3,
    backgroundColor: colors.goldAccent,
    borderRadius: 2,
    opacity: 0.7,
  },
};

// Layout Styles
export const layoutStyles = {
  screenContainer: {
    flex: 1,
  },
  contentContainer: {
    flex: 1,
    padding: 20,
  },
  centeredContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  buttonRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    gap: 12,
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  backgroundOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(26,16,51,0.55)",
    pointerEvents: "none",
  },
};

// Button state helpers (compose on top of createOrnateButton result)
export const buttonStates = {
  disabled: {
    opacity: 0.6,
  },
  pressed: {
    transform: [{ scale: 0.98 }],
  },
};
