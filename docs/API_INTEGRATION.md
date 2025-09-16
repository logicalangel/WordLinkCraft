# API Integration Guide

This document explains how to integrate your Word Puzzle game with a server-side API for dynamic word fetching.

## Overview

The game now supports two modes:

1. **Offline Mode**: Uses the local dictionary (1,980 words) - works without internet
2. **API Mode**: Fetches words from a server based on difficulty and length parameters

## API Implementation

### Current State (Placeholder)

The `fetchWordsFromAPI` function in `utils/gameLogic.js` currently contains placeholder code that simulates API calls. Replace this with your actual API implementation.

### Required API Endpoint

Your API should provide an endpoint that accepts these parameters:

```
GET /api/words?level={level}&minLength={minLength}&maxLength={maxLength}&count={count}
```

**Parameters:**

- `level`: Difficulty level ("basic", "intermiddate", "hard")
- `minLength`: Minimum word length (default: 3)
- `maxLength`: Maximum word length (default: 5)
- `count`: Number of words to fetch (default: 50-100)

**Response Format:**

```json
{
  "words": [
    {
      "text": "cat",
      "length": 3,
      "score": 3,
      "level": "basic"
    },
    {
      "text": "dog",
      "length": 3,
      "score": 3,
      "level": "basic"
    }
    // ... more words
  ]
}
```

### Implementation Steps

1. **Replace the placeholder in `fetchWordsFromAPI`:**

```javascript
export const fetchWordsFromAPI = async (
  level = "basic",
  minLength = 3,
  maxLength = 5,
  count = 50,
) => {
  try {
    const response = await fetch(
      `https://your-api.com/words?level=${level}&minLength=${minLength}&maxLength=${maxLength}&count=${count}`,
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer YOUR_API_TOKEN", // If needed
        },
      },
    );

    if (!response.ok) {
      throw new Error(`API request failed: ${response.status}`);
    }

    const data = await response.json();
    return data.words; // Assuming API returns { words: [...] }
  } catch (error) {
    console.error("Failed to fetch words from API:", error);

    // Fallback to local dictionary
    const fallbackWords = dictionary
      .filter(
        (word) =>
          word.level === level &&
          word.length >= minLength &&
          word.length <= maxLength,
      )
      .slice(0, count);

    return fallbackWords;
  }
};
```

2. **Update the API URL and authentication** in the function above.

3. **Test the API integration** by enabling API mode in the GameModeSelector.

## How It Works

### Game Flow with API

1. User selects difficulty level and API mode
2. `initializeGameWithAPI` calls `fetchWordsFromAPI` with selected parameters
3. Words are fetched from server (or local fallback on error)
4. `generateLettersFromWords` creates optimal letters based on fetched words
5. Game proceeds with server-provided words as targets

### Letter Generation Algorithm

The `generateLettersFromWords` function analyzes the fetched words to:

- Count letter frequency across all target words
- Ensure proper vowel/consonant ratio (2-3 vowels out of 8 letters)
- Prioritize letters that appear most frequently in target words
- Generate a set of letters that can form multiple words

### Benefits of API Mode

- **Dynamic Content**: Fresh words for each game session
- **Difficulty Control**: Server can provide words specifically for chosen difficulty
- **Analytics**: Track which words are most/least found
- **Content Updates**: Add new words without app updates
- **Personalization**: API can eventually provide personalized word sets

## Fallback Strategy

The game includes robust fallback mechanisms:

1. **API Failure**: Falls back to local dictionary
2. **Invalid Response**: Validates and normalizes API data
3. **Network Issues**: Shows user-friendly error messages
4. **No Words Found**: Generates random letters as backup

## Testing

### Testing API Mode

1. Set `useAPI={true}` in GameScreen props
2. Select "Online Mode" in GameModeSelector
3. Check browser/debug console for API calls and responses
4. Test with/without internet connection to verify fallbacks

### Testing Offline Mode

1. Select "Offline Mode" in GameModeSelector
2. Verify it uses local dictionary (check console logs)
3. Should work without internet connection

## Security Considerations

- **API Keys**: Store securely, not in client code
- **Rate Limiting**: Implement on server side
- **Validation**: Validate all API responses before use
- **HTTPS**: Use secure connections only
- **Error Handling**: Don't expose sensitive error details to users

## Performance

- **Caching**: Consider caching API responses for offline use
- **Loading States**: UI shows loading indicators during API calls
- **Timeouts**: Implement reasonable request timeouts
- **Pagination**: For large word sets, consider pagination

## Future Enhancements

- **User Accounts**: Personalized word difficulty based on performance
- **Word History**: Track which words user has seen before
- **Multiplayer**: Real-time word challenges between players
- **Categories**: Theme-based word sets (animals, food, etc.)
- **Languages**: Multi-language support via API
