# Game Button Styles - WordLinkCraft

## Overview

This document describes the reusable button style system implemented for the WordLinkCraft game, featuring an ornate Arabic/Persian architectural theme.

## Shared Styles Location

All shared styles are located in: `/styles/gameStyles.js`

## Button Variants

### Available Button Types

The `createOrnateButton(variant, flex)` function supports these variants:

1. **primary** - Main wooden brown theme

   - Background: `#8B4513` (Saddle Brown)
   - Border: `#CD853F` (Sandy Brown)
   - Use for: Primary actions, submit buttons

2. **secondary** - Darker wooden theme

   - Background: `#A0522D` (Sienna)
   - Border: `#DEB887` (Burlywood)
   - Use for: Secondary actions, navigation

3. **warning** - Orange/copper theme

   - Background: `#D2691E` (Chocolate)
   - Border: `#F4A460` (Sandy Brown)
   - Use for: Warning actions, hints

4. **success** - Green theme

   - Background: `#228B22` (Forest Green)
   - Border: `#CD853F` (Sandy Brown)
   - Use for: Success actions, positive feedback

5. **danger** - Red/brown theme
   - Background: `#A0522D` (Sienna)
   - Border: `#CD853F` (Sandy Brown)
   - Use for: Destructive actions, clear/reset

## Usage Examples

### Basic Button

```javascript
import { createOrnateButton, textStyles } from "../styles/gameStyles";

<TouchableOpacity onPress={handleAction} style={createOrnateButton("primary")}>
  <Text style={textStyles.ornateButton}>BUTTON TEXT</Text>
</TouchableOpacity>;
```

### Button with Custom Flex

```javascript
// Submit button takes more space (flex: 2)
<TouchableOpacity
  onPress={handleSubmit}
  style={createOrnateButton("primary", 2)}
>
  <Text style={textStyles.ornateButton}>SUBMIT WORD</Text>
</TouchableOpacity>
```

### Custom Button Style Override

```javascript
<TouchableOpacity
  onPress={handleAction}
  style={{
    ...createOrnateButton("warning"),
    paddingVertical: 18, // Override padding
    paddingHorizontal: 50,
  }}
>
  <Text
    style={{
      ...textStyles.ornateButton,
      fontSize: 24, // Override font size
    }}
  >
    PLAY GAME
  </Text>
</TouchableOpacity>
```

## Text Styles

### Available Text Styles

- `textStyles.ornateButton` - Standard button text
- `textStyles.ornateTitle` - Large titles
- `textStyles.ornateSubtitle` - Subtitles
- `textStyles.ornateBody` - Body text

## Color Scheme

### Primary Colors

- **Primary Wood**: `#8B4513` - Main wooden background
- **Secondary Wood**: `#A0522D` - Darker wood accents
- **Light Wood**: `#CD853F` - Borders and highlights
- **Text Light**: `#F5DEB3` - Primary text color
- **Gold Accent**: `#FFD700` - Special highlights

### Shadow Effects

All buttons include consistent shadow effects:

- Shadow Color: `#000`
- Shadow Offset: `{ width: 0, height: 4 }`
- Shadow Opacity: `0.4`
- Shadow Radius: `8`
- Elevation: `8` (Android)

## Layout Styles

### Button Containers

```javascript
// Horizontal button row
<View style={layoutStyles.buttonRow}>
  {/* Buttons here */}
</View>

// Screen container
<View style={layoutStyles.screenContainer}>
  {/* Screen content */}
</View>
```

## Implementation in Components

### GameScreen.js

- Clear Button: `createOrnateButton('danger', 1)`
- Submit Button: `createOrnateButton('primary', 2)`
- Hint Button: `createOrnateButton('warning', 1)`

### StartScreen.js

- Play Button: `createOrnateButton('warning')` with custom padding

### ResultsScreen.js

- Play Again: `createOrnateButton('primary')`
- Main Menu: `createOrnateButton('secondary')`

## Background Image Implementation

### Background Image Usage

All main screens now use the `bg.jpg` asset as a background image with an ornate overlay:

```javascript
import { ImageBackground } from "react-native";

<ImageBackground
  source={require("../assets/bg.jpg")}
  style={layoutStyles.screenContainer}
  resizeMode="cover"
>
  {/* Ornate Overlay for better readability */}
  <View style={layoutStyles.backgroundOverlay} />

  {/* Screen content */}
</ImageBackground>;
```

### Overlay Settings

- **Opacity**: 0.7 for optimal text readability
- **Color**: `colors.backgroundDark` (#3E2723) for warm brown tone
- **Purpose**: Maintains ornate theme while ensuring content visibility

### Screen Implementation

- **GameScreen**: ImageBackground with 0.7 overlay opacity
- **StartScreen**: ImageBackground with 0.6 overlay opacity (lighter)
- **ResultsScreen**: ImageBackground with 0.7 overlay opacity

## Benefits

1. **Consistency** - All buttons share the same visual style
2. **Maintainability** - Single source of truth for button styles
3. **Flexibility** - Easy to create button variants
4. **Theme Coherence** - Unified ornate architectural aesthetic
5. **Code Reuse** - Reduces duplication across components

## Future Enhancements

- Add disabled state styling
- Add loading state with spinner
- Add icon support within buttons
- Add button size variants (small, medium, large)
- Add gradient background options
