import { MsEdgeTTS, OUTPUT_FORMAT } from 'msedge-tts';

// Lightweight in-memory audio cache to make repeated phrases instantaneous
const audioCache = new Map();
const MAX_CACHE_ENTRIES = 50;

const isBanglaText = (text = '', lang = '') => {
  const lower = String(lang || '').toLowerCase();
  if (lower.startsWith('bn') || lower === 'bdsl' || lower === 'bangla') return true;
  return /[\u0980-\u09FF]/.test(text);
};

/**
 * Normalizes Bangla/English text for clean, natural TTS pronunciation:
 * - NFC Unicode normalization (prevents broken Bangla conjuncts/matras)
 * - Removes wrapping quotes and redundant symbols
 * - Converts slash alternatives (e.g. দাদা/নানা) into spoken phrasing
 */
const normalizeTextForTTS = (rawText, isBangla) => {
  let text = String(rawText || '')
    .normalize('NFC')
    .replace(/[“”"‘’']/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  if (isBangla) {
    text = text
      .replace(/([\u0980-\u09FF])\s*\/\s*([\u0980-\u09FF])/g, '$1 বা $2')
      .replace(/([\u0980-\u09FF])-([\u0980-\u09FF])/g, '$1 $2')
      .replace(/([।,!?])\s*/g, '$1 ')
      .trim();
  }

  return text;
};

/**
 * Splits long text into <= maxLen chunks along punctuation/word boundaries
 * so Google TTS never truncates or rejects longer paragraphs.
 */
const splitTextIntoChunks = (text, maxLen = 170) => {
  if (text.length <= maxLen) return [text];

  const chunks = [];
  const sentences = text.split(/(?<=[।.,!?])\s+/);
  let current = '';

  for (const sentence of sentences) {
    if (!sentence) continue;
    if ((current + ' ' + sentence).trim().length <= maxLen) {
      current = (current ? `${current} ${sentence}` : sentence).trim();
    } else {
      if (current) chunks.push(current);
      if (sentence.length <= maxLen) {
        current = sentence;
      } else {
        const words = sentence.split(/\s+/);
        let part = '';
        for (const w of words) {
          if ((part + ' ' + w).trim().length <= maxLen) {
            part = (part ? `${part} ${w}` : w).trim();
          } else {
            if (part) chunks.push(part);
            part = w;
          }
        }
        current = part;
      }
    }
  }
  if (current) chunks.push(current);
  return chunks;
};

/**
 * Synthesizes crystal-clear standard Bangla/English speech via Google TTS.
 */
const synthesizeViaGoogleTTS = async (text, tl = 'bn') => {
  const chunks = splitTextIntoChunks(text, 170);
  const buffers = [];

  for (const chunk of chunks) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 7000);
    try {
      const url = `https://translate.google.com/translate_tts?ie=UTF-8&q=${encodeURIComponent(chunk)}&tl=${tl}&client=tw-ob`;
      const resp = await fetch(url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
          Referer: 'https://translate.google.com/',
        },
        signal: controller.signal,
      });

      if (!resp.ok) {
        throw new Error(`Google TTS HTTP ${resp.status}`);
      }

      const contentType = resp.headers.get('content-type') || '';
      if (!contentType.includes('audio')) {
        throw new Error(`Unexpected Google TTS content-type: ${contentType}`);
      }

      const buf = Buffer.from(await resp.arrayBuffer());
      if (buf.length === 0) {
        throw new Error('Empty Google TTS chunk');
      }
      buffers.push(buf);
    } finally {
      clearTimeout(timer);
    }
  }

  return Buffer.concat(buffers);
};

/**
 * Synthesizes speech via Microsoft Edge Neural TTS.
 */
const synthesizeViaEdgeTTS = async (text, voice) => {
  const tts = new MsEdgeTTS();
  try {
    await tts.setMetadata(voice, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);
    const { audioStream } = await tts.toStream(text);

    const chunks = [];
    await new Promise((resolve, reject) => {
      const timeout = setTimeout(() => {
        reject(new Error('Edge TTS stream timed out'));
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
      throw new Error('Empty audio buffer returned by Edge TTS');
    }
    return buffer;
  } finally {
    try {
      tts.close();
    } catch {
      // Ignore cleanup errors
    }
  }
};

/**
 * Synthesizes natural, accurately pronounced speech MP3 audio:
 * - Bangla: Google Bangla TTS (accurate standard Bangladeshi/Bengali pronunciation) with bn-IN-TanishaaNeural fallback
 * - English: Edge Neural en-US-AriaNeural with Google English TTS fallback
 */
export const synthesizeNeuralSpeech = async (text, lang = 'auto') => {
  const bangla = isBanglaText(text, lang);
  const cleanText = normalizeTextForTTS(text, bangla);

  if (!cleanText) {
    throw new Error('Text is required for TTS synthesis.');
  }

  const cacheKey = `${bangla ? 'bn-google' : 'en-edge'}::${cleanText}`;
  if (audioCache.has(cacheKey)) {
    return {
      buffer: audioCache.get(cacheKey),
      voice: bangla ? 'google-bn-neural' : 'en-US-AriaNeural',
      lang: bangla ? 'bn-BD' : 'en-US',
    };
  }

  let buffer = null;
  let usedVoice = '';

  if (bangla) {
    try {
      buffer = await synthesizeViaGoogleTTS(cleanText, 'bn');
      usedVoice = 'google-bn-standard';
    } catch (googleErr) {
      console.warn('[TTS] Google Bangla TTS failed, trying bn-IN-TanishaaNeural:', googleErr.message);
      buffer = await synthesizeViaEdgeTTS(cleanText, 'bn-IN-TanishaaNeural');
      usedVoice = 'bn-IN-TanishaaNeural';
    }
  } else {
    try {
      buffer = await synthesizeViaEdgeTTS(cleanText, 'en-US-AriaNeural');
      usedVoice = 'en-US-AriaNeural';
    } catch (edgeErr) {
      console.warn('[TTS] Edge English TTS failed, trying Google EN:', edgeErr.message);
      buffer = await synthesizeViaGoogleTTS(cleanText, 'en');
      usedVoice = 'google-en-standard';
    }
  }

  if (audioCache.size >= MAX_CACHE_ENTRIES) {
    const firstKey = audioCache.keys().next().value;
    audioCache.delete(firstKey);
  }
  audioCache.set(cacheKey, buffer);

  return {
    buffer,
    voice: usedVoice,
    lang: bangla ? 'bn-BD' : 'en-US',
  };
};
