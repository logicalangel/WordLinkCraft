import { Audio } from "expo-audio";
import { Platform } from "react-native";

class SoundManager {
  constructor() {
    this.sounds = {};
    this.isEnabled = true;
    this.isInitialized = false;
  }

  async initialize() {
    try {
      if (Platform.OS !== "web") {
        // Initialize audio for mobile platforms
        await Audio.setAudioModeAsync({
          playsInSilentModeIOS: true,
          staysActiveInBackground: false,
          shouldDuckAndroid: true,
        });
      }
      this.isInitialized = true;
    } catch (error) {
      console.log("Error initializing audio:", error);
    }
  }

  // Generate simple tones for mobile using expo-audio
  async createToneSound(frequency, duration) {
    try {
      // Create a simple sine wave tone
      const sound = await Audio.Sound.createAsync(
        { uri: this.generateToneDataUri(frequency, duration) },
        { shouldPlay: false, volume: 0.3 },
      );
      return sound.sound;
    } catch (error) {
      console.log("Error creating tone:", error);
      return null;
    }
  }

  // Generate a data URI for a simple sine wave
  generateToneDataUri(frequency, duration) {
    // For mobile, we'll use a simple beep sound data URI
    // This is a basic WAV file header + sine wave data
    const sampleRate = 8000;
    const samples = Math.floor((sampleRate * duration) / 1000);

    // Simple sine wave generation (basic implementation)
    const buffer = new ArrayBuffer(44 + samples * 2);
    const view = new DataView(buffer);

    // WAV header
    const writeString = (offset, string) => {
      for (let i = 0; i < string.length; i++) {
        view.setUint8(offset + i, string.charCodeAt(i));
      }
    };

    writeString(0, "RIFF");
    view.setUint32(4, 36 + samples * 2, true);
    writeString(8, "WAVE");
    writeString(12, "fmt ");
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    writeString(36, "data");
    view.setUint32(40, samples * 2, true);

    // Generate sine wave samples
    for (let i = 0; i < samples; i++) {
      const sample =
        Math.sin((2 * Math.PI * frequency * i) / sampleRate) * 0.3 * 32767;
      view.setInt16(44 + i * 2, sample, true);
    }

    // Convert to base64
    const bytes = new Uint8Array(buffer);
    let binary = "";
    for (let i = 0; i < bytes.length; i++) {
      binary += String.fromCharCode(bytes[i]);
    }

    return `data:audio/wav;base64,${btoa(binary)}`;
  }

  async loadSound(name, config) {
    try {
      if (!this.isInitialized) {
        await this.initialize();
      }

      // Create sound using expo-audio for mobile
      const sound = await this.createToneSound(
        config.frequency,
        config.duration,
      );
      if (sound) {
        this.sounds[name] = sound;
      }
    } catch (error) {
      console.log(`Error loading sound ${name}:`, error);
    }
  }

  async playSound(name) {
    if (!this.isEnabled || !this.sounds[name]) {
      return;
    }

    try {
      // Stop and replay the sound
      await this.sounds[name].stopAsync();
      await this.sounds[name].setPositionAsync(0);
      await this.sounds[name].playAsync();
    } catch (error) {
      console.log(`Error playing sound ${name}:`, error);
    }
  }

  setEnabled(enabled) {
    this.isEnabled = enabled;
  }

  async unloadAll() {
    for (const sound of Object.values(this.sounds)) {
      try {
        await sound.unloadAsync();
      } catch (error) {
        console.log("Error unloading sound:", error);
      }
    }
    this.sounds = {};
  }

  // Method to initialize sounds with different frequencies for each sound type
  async initializeSounds() {
    try {
      await this.initialize();

      // Different frequencies for different sound types (mobile-optimized)
      const soundConfigs = {
        success: { frequency: 800, duration: 300 }, // High pitched success
        error: { frequency: 200, duration: 500 }, // Low pitched error
        click: { frequency: 600, duration: 100 }, // Medium click
        gameOver: { frequency: 300, duration: 800 }, // Low game over
        highScore: { frequency: 1000, duration: 600 }, // High celebration
      };

      for (const [name, config] of Object.entries(soundConfigs)) {
        await this.loadSound(name, config);
      }
    } catch (error) {
      console.log("Error initializing sounds:", error);
    }
  }
}

// Create and export a singleton instance
const soundManager = new SoundManager();

export default soundManager;
