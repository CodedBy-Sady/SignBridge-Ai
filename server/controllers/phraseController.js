import { v4 as uuidv4 } from 'uuid';
import { phraseModel } from '../models/phraseModel.js';

export const getPhrases = async (req, res, next) => {
  try {
    const lang = req.query.lang || '';
    const phrases = await phraseModel.findByUserId(req.user.id, lang);
    return res.json({
      success: true,
      phrases
    });
  } catch (error) {
    next(error);
  }
};

export const createPhrase = async (req, res, next) => {
  try {
    const { title, tokens = [], sentence_text, lang = 'bdsl', category = 'general' } = req.body;

    if (!sentence_text || !String(sentence_text).trim()) {
      return res.status(400).json({
        success: false,
        message: 'sentence_text is required to save a phrase.'
      });
    }

    const cleanSentence = String(sentence_text).trim();
    const cleanTitle = String(title || cleanSentence.slice(0, 42)).trim();

    const phrase = await phraseModel.create({
      id: uuidv4(),
      userId: req.user.id,
      title: cleanTitle,
      tokens,
      sentenceText: cleanSentence,
      lang,
      category
    });

    return res.status(201).json({
      success: true,
      message: 'Phrase saved to bookmarks.',
      phrase
    });
  } catch (error) {
    next(error);
  }
};

export const markPhraseUsed = async (req, res, next) => {
  try {
    const { id } = req.params;
    const phrase = await phraseModel.incrementUseCount(id, req.user.id);

    if (!phrase) {
      return res.status(404).json({
        success: false,
        message: 'Saved phrase not found.'
      });
    }

    return res.json({
      success: true,
      phrase
    });
  } catch (error) {
    next(error);
  }
};

export const deletePhrase = async (req, res, next) => {
  try {
    const { id } = req.params;
    const deleted = await phraseModel.deleteById(id, req.user.id);

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: 'Saved phrase not found.'
      });
    }

    return res.json({
      success: true,
      message: 'Saved phrase deleted.'
    });
  } catch (error) {
    next(error);
  }
};
