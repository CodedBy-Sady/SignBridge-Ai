import { useState, useEffect, useCallback, useRef } from 'react';
import { aiAPI } from '../services/api';

// Shared in-memory cache of generated object URLs per phrase to prevent redundant requests
const clientAudioCache = new Map();

/**
 * useTextToSpeech: Natural Neural Text-to-Speech hook with resilient browser fallback.
 * Primarily synthesizes realistic human-like audio (Bangla bn-BD-NabanitaNeural / English en-US-AriaNeural)
 * via /api/ai/tts, falling back cleanly to window.speechSynthesis when offline.
 */
export const useTextToSpeech = ({ defaultRate = 1.0, defaultPitch = 1.0, defaultVolume = 1.0 } = {}) => {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isSupported, setIsSupported] = useState(true);
  const [voices, setVoices] = useState([]);
  const [selectedVoice, setSelectedVoice] = useState(null);
  const [rate, setRate] = useState(defaultRate);
  const [pitch, setPitch] = useState(defaultPitch);
  const [volume, setVolume] = useState(defaultVolume);

  const utteranceRef = useRef(null);
  const audioRef = useRef(null);
  const speakRequestIdRef = useRef(0);

  useEffect(() => {
    if (typeof window === 'undefined') {
      setIsSupported(false);
      return;
    }

    if (!('speechSynthesis' in window) && typeof Audio === 'undefined') {
      setIsSupported(false);
      return;
    }

    if (!('speechSynthesis' in window)) return;

    const loadVoices = () => {
      const availableVoices = window.speechSynthesis.getVoices();
      setVoices(availableVoices);

      const preferred =
        availableVoices.find(
          (v) =>
            v.lang.startsWith('en') &&
            (v.name.includes('Natural') ||
              v.name.includes('Online') ||
              v.name.includes('Google') ||
              v.name.includes('Aria') ||
              v.name.includes('Jenny') ||
              v.name.includes('Samantha'))
        ) ||
        availableVoices.find((v) => v.lang.startsWith('en')) ||
        availableVoices[0];

      if (preferred) {
        setSelectedVoice((prev) => prev || preferred);
      }
    };

    loadVoices();

    if (window.speechSynthesis.onvoiceschanged !== undefined) {
      window.speechSynthesis.onvoiceschanged = loadVoices;
    }

    return () => {
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  const stop = useCallback(() => {
    speakRequestIdRef.current += 1;

    if (audioRef.current) {
      try {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      } catch {
        // Ignore cleanup errors
      }
      audioRef.current = null;
    }

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  }, []);

  const speakWithBrowserFallback = useCallback(
    (cleanText, isBangla, onEnd) => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
        setIsSpeaking(false);
        return;
      }

      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(cleanText);
      utterance.rate = rate;
      utterance.pitch = pitch;
      utterance.volume = volume;

      const availableVoices = voices.length > 0 ? voices : window.speechSynthesis.getVoices();

      if (isBangla) {
        utterance.lang = 'bn-BD';
        const banglaVoice =
          availableVoices.find((v) => v.lang.startsWith('bn') && (v.name.includes('Natural') || v.name.includes('Google'))) ||
          availableVoices.find((v) => v.lang.startsWith('bn'));
        if (banglaVoice) {
          utterance.voice = banglaVoice;
        }
      } else {
        utterance.lang = 'en-US';
        if (selectedVoice) {
          utterance.voice = selectedVoice;
        }
      }

      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => {
        setIsSpeaking(false);
        if (onEnd) onEnd();
      };
      utterance.onerror = (e) => {
        console.warn('[TextToSpeech Fallback Warning]', e);
        setIsSpeaking(false);
      };

      utteranceRef.current = utterance;
      window.speechSynthesis.speak(utterance);
    },
    [rate, pitch, volume, selectedVoice, voices]
  );

  const speak = useCallback(
    async (text, onEnd) => {
      const cleanText = String(text || '')
        .normalize('NFC')
        .replace(/^[“"']+|[”"']+$/g, '')
        .trim();
      if (!isSupported || !cleanText) return;

      stop();
      const requestId = speakRequestIdRef.current;
      const isBangla = /[\u0980-\u09FF]/.test(cleanText);
      const lang = isBangla ? 'bn' : 'en';
      const cacheKey = `${lang}::${cleanText}`;

      setIsSpeaking(true);

      try {
        let audioUrl = clientAudioCache.get(cacheKey);
        if (!audioUrl) {
          const response = await aiAPI.synthesizeTTS(cleanText, lang);
          if (requestId !== speakRequestIdRef.current) return;

          const blob = response?.data;
          if (!blob || blob.size === 0) {
            throw new Error('Empty audio payload');
          }
          audioUrl = URL.createObjectURL(blob);
          if (clientAudioCache.size >= 30) {
            const oldestKey = clientAudioCache.keys().next().value;
            const oldestUrl = clientAudioCache.get(oldestKey);
            clientAudioCache.delete(oldestKey);
            if (oldestUrl) URL.revokeObjectURL(oldestUrl);
          }
          clientAudioCache.set(cacheKey, audioUrl);
        }

        if (requestId !== speakRequestIdRef.current) return;

        const audio = new Audio(audioUrl);
        audio.playbackRate = Math.min(Math.max(rate, 0.5), 2.0);
        audio.volume = Math.min(Math.max(volume, 0), 1);

        audio.onended = () => {
          if (requestId === speakRequestIdRef.current) {
            setIsSpeaking(false);
            audioRef.current = null;
            if (onEnd) onEnd();
          }
        };

        audio.onerror = () => {
          if (requestId === speakRequestIdRef.current) {
            audioRef.current = null;
            speakWithBrowserFallback(cleanText, isBangla, onEnd);
          }
        };

        audioRef.current = audio;
        await audio.play();
      } catch (err) {
        if (requestId !== speakRequestIdRef.current) return;
        console.warn('[Neural TTS] Falling back to browser speechSynthesis:', err?.message || err);
        speakWithBrowserFallback(cleanText, isBangla, onEnd);
      }
    },
    [isSupported, rate, volume, stop, speakWithBrowserFallback]
  );

  return {
    isSpeaking,
    isSupported,
    voices,
    selectedVoice,
    setSelectedVoice,
    rate,
    setRate,
    pitch,
    setPitch,
    volume,
    setVolume,
    speak,
    stop,
  };
};

export default useTextToSpeech;
