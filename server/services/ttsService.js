import { MsEdgeTTS, OUTPUT_FORMAT } from 'msedge-tts';

// Lightweight in-memory audio cache to make repeated phrases instantaneous
const audioCache = new Map();
const MAX_CACHE_ENTRIES = 40;

const isBanglaText = (text = '', lang = '') => {
  const lower = String(lang || '').toLowerCase();
  if (lower.startsWith('bn') || lower === 'bdsl' || lower === 'bangla') return true;
  return /[\u0980-\u09FF]/.test(text);
};

/**
 * Synthesizes natural neural speech MP3 audio using Microsoft Edge Neural TTS.
 * Supports natural Bangladeshi Bangla (bn-BD-NabanitaNeural) and US English (en-US-AriaNeural).
 */
export const synthesizeNeuralSpeech = async (text, lang = 'auto') => {
  const cleanText = String(text || '').trim();
  if (!cleanText) {
    throw new Error('Text is required for TTS synthesis.');
  }

  const bangla = isBanglaText(cleanText, lang);
  const voice = bangla ? 'bn-BD-NabanitaNeural' : 'en-US-AriaNeural';
  const cacheKey = `${voice}::${cleanText}`;

  if (audioCache.has(cacheKey)) {
    return { buffer: audioCache.get(cacheKey), voice, lang: bangla ? 'bn-BD' : 'en-US' };
  }

  const tts = new MsEdgeTTS();
  try {
    await tts.setMetadata(voice, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);
    const { audioStream } = await tts.toStream(cleanText);

    const chunks = [];
    await new Promise((resolve, reject) => {
      const timeout = setTimeout(() => {
        reject(new Error('Neural TTS stream timed out'));
      }, 9000);

      audioStream.on('data', (chunk) => chunks.push(chunk));
      audioStream.on('end', () => {
        clearTimeout(timeout);
        resolve();
      });
      audioStream.on('error', (err) => {
        clearTimeout(timeout);
        reject(err);
      });
    });

    const buffer = Buffer.concat(chunks);
    if (buffer.length === 0) {
      throw new Error('Empty audio buffer returned by Neural TTS');
    }

    if (audioCache.size >= MAX_CACHE_ENTRIES) {
      const firstKey = audioCache.keys().next().value;
      audioCache.delete(firstKey);
    }
    audioCache.set(cacheKey, buffer);

    return { buffer, voice, lang: bangla ? 'bn-BD' : 'en-US' };
  } finally {
    try {
      tts.close();
    } catch {
      // Ignore cleanup errors
    }
  }
};
