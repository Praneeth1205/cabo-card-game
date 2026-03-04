import { Audio } from 'expo-av';

// Generate a beep tone using Audio API
async function playTone(frequency = 440, duration = 100, volume = 0.3, type = 'sine') {
  try {
    await Audio.setAudioModeAsync({
      playsInSilentModeIOS: true,
      staysActiveInBackground: false,
    });

    // We encode a tiny WAV file in base64 for each tone
    const sampleRate = 44100;
    const numSamples = Math.floor(sampleRate * (duration / 1000));
    const buffer = new ArrayBuffer(44 + numSamples * 2);
    const view = new DataView(buffer);

    // WAV header
    const writeString = (offset, str) => {
      for (let i = 0; i < str.length; i++) {
        view.setUint8(offset + i, str.charCodeAt(i));
      }
    };
    writeString(0, 'RIFF');
    view.setUint32(4, 36 + numSamples * 2, true);
    writeString(8, 'WAVE');
    writeString(12, 'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    writeString(36, 'data');
    view.setUint32(40, numSamples * 2, true);

    // Generate samples
    for (let i = 0; i < numSamples; i++) {
      let sample = 0;
      const t = i / sampleRate;
      const envelope = Math.min(1, Math.min(i / 100, (numSamples - i) / 100));

      if (type === 'sine') {
        sample = Math.sin(2 * Math.PI * frequency * t);
      } else if (type === 'square') {
        sample = Math.sin(2 * Math.PI * frequency * t) > 0 ? 1 : -1;
      } else if (type === 'triangle') {
        sample = (2 / Math.PI) * Math.asin(Math.sin(2 * Math.PI * frequency * t));
      }

      const value = Math.max(-1, Math.min(1, sample * envelope * volume));
      view.setInt16(44 + i * 2, value * 0x7fff, true);
    }

    // Convert to base64
    const bytes = new Uint8Array(buffer);
    let binary = '';
    for (let i = 0; i < bytes.byteLength; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    const base64 = btoa(binary);
    const uri = `data:audio/wav;base64,${base64}`;

    const { sound } = await Audio.Sound.createAsync({ uri }, { volume });
    await sound.playAsync();
    setTimeout(() => sound.unloadAsync(), duration + 500);
  } catch (e) {
    // Silently fail — sound is non-critical
    console.log('Sound error:', e);
  }
}

// ─── GAME SOUNDS ──────────────────────────────────────────────────────────────

export const Sounds = {
  cardFlip: () => playTone(600, 80, 0.2, 'sine'),

  cardDraw: () => playTone(440, 100, 0.25, 'sine'),

  cardDiscard: () => playTone(300, 120, 0.2, 'triangle'),

  cardSwap: async () => {
    await playTone(400, 80, 0.2, 'sine');
    setTimeout(() => playTone(600, 80, 0.2, 'sine'), 100);
  },

  cabo: async () => {
    // Dramatic ascending tones
    await playTone(400, 120, 0.4, 'square');
    setTimeout(() => playTone(500, 120, 0.4, 'square'), 130);
    setTimeout(() => playTone(700, 200, 0.4, 'square'), 260);
  },

  win: async () => {
    // Happy ascending melody
    const notes = [523, 659, 784, 1047];
    notes.forEach((freq, i) => {
      setTimeout(() => playTone(freq, 180, 0.35, 'sine'), i * 160);
    });
  },

  lose: async () => {
    // Descending sad tones
    const notes = [400, 350, 300, 250];
    notes.forEach((freq, i) => {
      setTimeout(() => playTone(freq, 180, 0.3, 'triangle'), i * 160);
    });
  },

  buttonTap: () => playTone(800, 50, 0.15, 'sine'),

  passPhone: async () => {
    await playTone(500, 80, 0.2, 'sine');
    setTimeout(() => playTone(700, 80, 0.2, 'sine'), 100);
  },
};