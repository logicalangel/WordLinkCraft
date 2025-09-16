import DynamicPixels from "@dynamicpixels/typescript";
import dictionary from "../data/dictionary.json";
import { Query } from "@dynamicpixels/typescript/dist/ports/table";

/**
 * API placeholder for fetching words from server
 * @param {string} level - Difficulty level ('basic', 'intermiddate', 'hard')
 * @param {number} minLength - Minimum word length (default: 3)
 * @param {number} maxLength - Maximum word length (default: 5)
 * @param {number} count - Number of words to fetch (default: 50)
 * @returns {Promise<Array>} Promise resolving to array of word objects
 */
export const fetchWordsFromAPI = async (
  level = "basic",
  minLength = 3,
  maxLength = 5,
  count = 50,
) => {
  try {
    let dictionary = await DynamicPixels.Table.Find({
      tableId: "68c8e38d01dbcbce0adf46a9",
      findOptions: {
        skip: 0,
        limit: count,
        conditions: {
          op: "AND",
          list: [
            { op: "=", field: "level", value: level },
            { op: ">=", field: "length", value: minLength },
            { op: "<=", field: "length", value: maxLength },
          ],
        },
      },
    });

    console.log(
      `[API] Fetched ${dictionary.length} words for level: ${level}, length: ${minLength}-${maxLength}`,
    );
    return dictionary;
  } catch (error) {
    console.error(`Failed to fetch words from API: ${error.message}`);
    throw error;
  }
};

/**
 * Generates optimal letters based on fetched words to ensure good gameplay
 * @param {Array} words - Array of word objects from API
 * @param {number} letterCount - Number of letters to generate (default: 8)
 * @returns {string[]} Array of letters optimized for the given words
 */
export const generateLettersFromWords = (words, letterCount = 8) => {
  if (!words || words.length === 0) {
    throw new Error("No words provided - server data required");
  }

  // Count letter frequency in the word set
  const letterFrequency = {};
  const vowels = new Set(["A", "E", "I", "O", "U"]);

  words.forEach((wordObj) => {
    const word = wordObj.text.toUpperCase();
    for (const letter of word) {
      letterFrequency[letter] = (letterFrequency[letter] || 0) + 1;
    }
  });

  // Sort letters by frequency
  const sortedLetters = Object.entries(letterFrequency)
    .sort(([, a], [, b]) => b - a)
    .map(([letter]) => letter);

  // Ensure we have enough vowels (at least 2-3)
  const selectedLetters = [];
  const usedLetters = new Set();

  // First, add most frequent vowels
  const frequentVowels = sortedLetters.filter((letter) => vowels.has(letter));
  const vowelCount = Math.min(3, Math.max(2, Math.floor(letterCount * 0.3)));

  for (let i = 0; i < vowelCount && i < frequentVowels.length; i++) {
    selectedLetters.push(frequentVowels[i]);
    usedLetters.add(frequentVowels[i]);
  }

  // Fill remaining slots with most frequent consonants
  const frequentConsonants = sortedLetters.filter(
    (letter) => !vowels.has(letter) && !usedLetters.has(letter),
  );

  for (
    let i = 0;
    i < frequentConsonants.length && selectedLetters.length < letterCount;
    i++
  ) {
    selectedLetters.push(frequentConsonants[i]);
    usedLetters.add(frequentConsonants[i]);
  }

  // If we still need more letters, add common ones
  const commonLetters = ["R", "S", "T", "L", "N"];
  for (const letter of commonLetters) {
    if (selectedLetters.length >= letterCount) break;
    if (!usedLetters.has(letter)) {
      selectedLetters.push(letter);
      usedLetters.add(letter);
    }
  }

  // Ensure we have exactly the requested number of letters
  while (selectedLetters.length < letterCount) {
    const randomLetter = String.fromCharCode(
      65 + Math.floor(Math.random() * 26),
    );
    if (!usedLetters.has(randomLetter)) {
      selectedLetters.push(randomLetter);
      usedLetters.add(randomLetter);
    }
  }

  console.log(
    `[Letter Generation] Generated letters: ${selectedLetters.join(
      ", ",
    )} from ${words.length} words`,
  );
  return shuffleArray(selectedLetters.slice(0, letterCount));
};

/**
 * Main function to start a new game with API-fetched words
 * @param {string} level - Difficulty level ('basic', 'intermiddate', 'hard')
 * @param {number} minLength - Minimum word length (default: 3)
 * @param {number} maxLength - Maximum word length (default: 5)
 * @param {number} letterCount - Number of letters to generate (default: 8)
 * @returns {Promise<Object>} Game setup object with letters and target words
 */
export const initializeGameWithAPI = async (
  level = "basic",
  minLength = 3,
  maxLength = 5,
  letterCount = 8,
) => {
  try {
    console.log(
      `[Game Init] Starting game with level: ${level}, word length: ${minLength}-${maxLength}`,
    );

    // Fetch words from API
    const fetchedWords = await fetchWordsFromAPI(
      level,
      minLength,
      maxLength,
      100,
    );

    if (fetchedWords.length === 0) {
      throw new Error("No words available for the specified criteria");
    }

    // Generate optimal letters based on fetched words
    const gameLetters = generateLettersFromWords(fetchedWords, letterCount);

    // Find which of the fetched words can actually be formed with the generated letters
    const playableWords = fetchedWords.filter((wordObj) =>
      canFormWord(wordObj.text, gameLetters),
    );

    // Calculate game statistics
    const gameStats = {
      totalWords: playableWords.length,
      totalPossibleScore: playableWords.reduce(
        (sum, word) => sum + word.score,
        0,
      ),
      averageWordLength:
        playableWords.length > 0
          ? playableWords.reduce((sum, word) => sum + word.length, 0) /
            playableWords.length
          : 0,
      difficulty: level,
      letterCount: letterCount,
    };

    console.log(
      `[Game Setup] ${playableWords.length} playable words generated`,
    );
    console.log(
      `[Game Setup] Total possible score: ${gameStats.totalPossibleScore}`,
    );

    return {
      letters: gameLetters,
      targetWords: playableWords,
      gameStats: gameStats,
      level: level,
    };
  } catch (error) {
    console.error("Failed to initialize game with API:", error);
    throw error;
  }
};

/**
 * Shuffles an array using Fisher-Yates algorithm
 * @param {any[]} array - Array to shuffle
 * @returns {any[]} Shuffled array
 */
export const shuffleArray = (array) => {
  const newArray = [...array];
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
  }
  return newArray;
};

/**
 * Validates if a word exists in the dictionary
 * @param {string} word - Word to validate
 * @returns {boolean} True if word is valid
 */
export const isValidWord = (word) => {
  if (!word || word.length < 3) return false;
  return dictionary.some(
    (item) => item.text.toLowerCase() === word.toLowerCase(),
  );
};

/**
 * Checks if a word can be formed from available letters
 * @param {string} word - Word to check
 * @param {string[]} availableLetters - Available letters
 * @returns {boolean} True if word can be formed
 */
export const canFormWord = (word, availableLetters) => {
  const wordLetters = word.toUpperCase().split("");
  const letterCounts = {};

  // Count available letters
  availableLetters.forEach((letter) => {
    letterCounts[letter] = (letterCounts[letter] || 0) + 1;
  });

  // Check if word can be formed
  for (const letter of wordLetters) {
    if (!letterCounts[letter] || letterCounts[letter] === 0) {
      return false;
    }
    letterCounts[letter]--;
  }

  return true;
};

/**
 * Calculates score for a word
 * @param {string} word - Word to score
 * @returns {number} Score for the word
 */
export const calculateWordScore = (word) => {
  if (!word) return 0;

  // Try to find the word in server data to get its score
  const dictionaryEntry = dictionary.find(
    (item) => item.text.toLowerCase() === word.toLowerCase(),
  );
  if (dictionaryEntry) {
    return dictionaryEntry.score;
  }

  // If not found in server data, the word is invalid
  throw new Error(`Word "${word}" not found in server data`);
};

/**
 * Finds all possible words that can be made from given letters
 * @param {string[]} letters - Available letters
 * @param {Array} targetWords - Optional array of target words from API (if available)
 * @returns {string[]} Array of possible words
 */
export const findPossibleWords = (letters, targetWords = null) => {
  // Only use target words from API - no fallback
  if (!targetWords || !Array.isArray(targetWords)) {
    throw new Error(
      "Target words from server required - no fallback available",
    );
  }

  return targetWords
    .filter((wordObj) => {
      const word = typeof wordObj === "string" ? wordObj : wordObj.text;
      return word.length >= 3 && canFormWord(word, letters);
    })
    .map((wordObj) => (typeof wordObj === "string" ? wordObj : wordObj.text));
};

/**
 * Formats time in MM:SS format
 * @param {number} seconds - Time in seconds
 * @returns {string} Formatted time string
 */
export const formatTime = (seconds) => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins.toString().padStart(2, "0")}:${secs
    .toString()
    .padStart(2, "0")}`;
};

/**
 * Gets a hint word from possible words
 * @param {string[]} letters - Available letters
 * @param {string[]} foundWords - Already found words
 * @param {Array} targetWords - Optional array of target words from API
 * @returns {string|null} Hint word or null if none available
 */
export const getHint = (letters, foundWords, targetWords = null) => {
  const possibleWords = findPossibleWords(letters, targetWords);
  const remainingWords = possibleWords.filter(
    (word) => !foundWords.includes(word.toLowerCase()),
  );

  if (remainingWords.length === 0) return null;

  // Return shortest available word as hint
  return remainingWords.sort((a, b) => a.length - b.length)[0];
};

/**
 * Finds words by difficulty level from server data
 * @param {string} level - Difficulty level ('basic', 'intermiddate', 'hard')
 * @param {string[]} letters - Available letters (optional)
 * @param {Array} serverWords - Words from server (required)
 * @returns {string[]} Array of words at the specified difficulty
 */
export const findWordsByDifficulty = (
  level,
  letters = null,
  serverWords = null,
) => {
  if (!serverWords || !Array.isArray(serverWords)) {
    throw new Error("Server words required - no fallback available");
  }

  let filteredWords = serverWords.filter((item) => item.level === level);

  if (letters) {
    filteredWords = filteredWords.filter(
      (item) => item.text.length >= 3 && canFormWord(item.text, letters),
    );
  }

  return filteredWords.map((item) => item.text);
};

/**
 * Gets word statistics for a set of letters
 * @param {string[]} letters - Available letters
 * @param {Array} targetWords - Optional array of target words from API
 * @returns {Object} Statistics about possible words
 */
export const getWordStats = (letters, targetWords = null) => {
  // Only use target words from API - no fallback
  if (!targetWords || !Array.isArray(targetWords)) {
    throw new Error(
      "Target words from server required - no fallback available",
    );
  }

  const possibleWords = targetWords.filter((wordObj) => {
    const word = typeof wordObj === "string" ? wordObj : wordObj.text;
    return word.length >= 3 && canFormWord(word, letters);
  });

  const stats = {
    total: possibleWords.length,
    basic: 0,
    intermiddate: 0,
    hard: 0,
    totalScore: 0,
    averageLength: 0,
  };

  possibleWords.forEach((item) => {
    const level = typeof item === "string" ? "basic" : item.level || "basic";
    const score =
      typeof item === "string" ? calculateWordScore(item) : item.score || 0;
    const length =
      typeof item === "string"
        ? item.length
        : item.text
        ? item.text.length
        : item.length;

    stats[level]++;
    stats.totalScore += score;
  });

  if (possibleWords.length > 0) {
    stats.averageLength =
      possibleWords.reduce((sum, item) => {
        const length =
          typeof item === "string"
            ? item.length
            : item.text
            ? item.text.length
            : item.length;
        return sum + length;
      }, 0) / possibleWords.length;
  }

  return stats;
};

/**
 * Validates API response format
 * @param {any} response - API response to validate
 * @returns {boolean} True if response is valid
 */
export const validateAPIResponse = (response) => {
  if (!Array.isArray(response)) return false;

  return response.every(
    (word) =>
      word &&
      (typeof word === "string" ||
        (typeof word === "object" &&
          typeof word.text === "string" &&
          typeof word.length === "number" &&
          typeof word.score === "number" &&
          typeof word.level === "string")),
  );
};

/**
 * Normalizes API word response to consistent format
 * @param {Array} words - Words from API
 * @returns {Array} Normalized word objects
 */
export const normalizeAPIWords = (words) => {
  if (!Array.isArray(words)) return [];

  return words
    .map((word) => {
      if (typeof word === "string") {
        throw new Error(
          "Server must provide complete word objects with level and score",
        );
      }

      return {
        text: word.text || "",
        length: word.length || word.text?.length || 0,
        score: word.score || 0,
        level: word.level || "basic",
      };
    })
    .filter((word) => word.text && word.text.length >= 3);
};

/**
 * Determines game difficulty based on user's current performance
 * @param {number} currentScore - User's current score in the session
 * @param {number} highScore - User's all-time high score
 * @param {number} gamesPlayed - Number of games played in this session (optional)
 * @returns {string} Difficulty level ('basic', 'intermiddate', 'hard')
 */
export const getDifficultyFromScore = (
  currentScore = 0,
  highScore = 0,
  gamesPlayed = 1,
) => {
  // Use the higher of current score or high score for calculation
  const baseScore = Math.max(currentScore, highScore);

  // Factor in session performance - if user is doing well in current session
  const sessionBonus =
    gamesPlayed > 1 && currentScore > highScore * 0.7 ? 10 : 0;
  const effectiveScore = baseScore + sessionBonus;

  // Score thresholds for difficulty progression
  if (effectiveScore >= 80) {
    return "hard"; // Expert level - 80+ points
  } else if (effectiveScore >= 40) {
    return "intermiddate"; // Intermediate level - 40-79 points
  } else {
    return "basic"; // Beginner level - 0-39 points
  }
};

/**
 * Gets difficulty description for display
 * @param {string} difficulty - Difficulty level
 * @param {number} score - Score that determined this difficulty
 * @returns {string} Human-readable difficulty description
 */
export const getDifficultyDescription = (difficulty, score) => {
  const descriptions = {
    basic: `Beginner Level (Score: ${score})`,
    intermiddate: `Intermediate Level (Score: ${score})`,
    hard: `Expert Level (Score: ${score})`,
  };

  return descriptions[difficulty] || `${difficulty} Level (Score: ${score})`;
};

/**
 * Gets next difficulty threshold info for user motivation
 * @param {number} currentScore - User's current score
 * @param {number} highScore - User's all-time high score
 * @returns {Object|null} Next threshold info or null if at max level
 */
export const getNextDifficultyThreshold = (currentScore, highScore) => {
  const baseScore = Math.max(currentScore, highScore);

  if (baseScore < 40) {
    return {
      nextLevel: "intermiddate",
      pointsNeeded: 40 - baseScore,
      description: "Reach 40 points to unlock Intermediate difficulty",
    };
  } else if (baseScore < 80) {
    return {
      nextLevel: "hard",
      pointsNeeded: 80 - baseScore,
      description: "Reach 80 points to unlock Expert difficulty",
    };
  }

  return null; // Already at max difficulty
};
