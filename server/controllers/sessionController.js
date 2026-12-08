import { v4 as uuidv4 } from 'uuid';
import { sessionModel } from '../models/sessionModel.js';
import { messageModel } from '../models/messageModel.js';
import { analyticsModel } from '../models/analyticsModel.js';
import { reconstructSentenceFromGlosses } from '../services/geminiService.js';

export const startSession = async (req, res, next) => {
  try {
    const { title = 'Two-Way Conversation', metadata } = req.body;
    const userId = req.user.id;

    const newSession = await sessionModel.create({
      id: uuidv4(),
      userId,
      title,
      status: 'active',
      metadata
    });

    await messageModel.create({
      id: uuidv4(),
      sessionId: newSession.id,
      senderRole: 'system',
      inputType: 'text',
      lang: 'en',
      rawContent: 'Session created',
      finalContent: 'SignBridge AI session started. Ready for two-way communication.',
      confidenceScore: 1.00
    });

    return res.status(201).json({
      success: true,
      message: 'Session started successfully.',
      session: newSession
    });
  } catch (error) {
    next(error);
  }
};

export const getSessionById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const session = await sessionModel.findById(id);

    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Session not found.'
      });
    }

    if (session.user_id !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Access denied to this session.'
      });
    }

    const messages = await messageModel.findBySessionId(id);

    return res.json({
      success: true,
      session,
      messages
    });
  } catch (error) {
    next(error);
  }
};

export const getUserSessions = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const searchQuery = req.query.q || '';
    const sessions = await sessionModel.findByUserId(userId, searchQuery);

    return res.json({
      success: true,
      sessions
    });
  } catch (error) {
    next(error);
  }
};

export const postMessage = async (req, res, next) => {
  try {
    const { id: sessionId } = req.params;
    const { sender_role, input_type, raw_content, confidence_score, lang = 'asl' } = req.body;
    let { final_content } = req.body;

    const session = await sessionModel.findById(sessionId);
    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Session not found.'
      });
    }

    if (session.user_id !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Access denied to post to this session.'
      });
    }

    if (!sender_role || !input_type) {
      return res.status(400).json({
        success: false,
        message: 'sender_role and input_type are required.'
      });
    }

    if (!final_content && raw_content && input_type === 'sign_ai') {
      const history = await messageModel.findBySessionId(sessionId);
      const reconstructed = await reconstructSentenceFromGlosses(raw_content, history, lang);
      final_content = reconstructed.sentence;
    }

    if (!final_content) {
      return res.status(400).json({
        success: false,
        message: 'final_content or raw_content must be provided.'
      });
    }

    const message = await messageModel.create({
      id: uuidv4(),
      sessionId,
      senderRole: sender_role,
      inputType: input_type,
      lang,
      rawContent: raw_content || null,
      finalContent: final_content,
      confidenceScore: confidence_score || 0.95
    });

    if (input_type === 'sign_ai' && raw_content) {
      const tokens = String(raw_content).trim().split(/\s+/).filter(Boolean);
      if (tokens.length > 0) {
        analyticsModel.recordEvents({
          userId: req.user.id,
          sessionId,
          gestures: tokens,
          lang,
          confidence: confidence_score || 0.95,
          source: 'session-turn'
        }).catch(() => {});
      }
    }

    return res.status(201).json({
      success: true,
      message: 'Message added to session transcript.',
      data: message
    });
  } catch (error) {
    next(error);
  }
};

export const renameSession = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { title } = req.body;

    if (!title || !String(title).trim()) {
      return res.status(400).json({
        success: false,
        message: 'A non-empty session title is required.'
      });
    }

    const existing = await sessionModel.findById(id);
    if (!existing) {
      return res.status(404).json({
        success: false,
        message: 'Session not found.'
      });
    }
    if (existing.user_id !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Access denied to rename this session.'
      });
    }

    const updated = await sessionModel.renameSession(id, req.user.id, title);
    return res.json({
      success: true,
      message: 'Session renamed successfully.',
      session: updated
    });
  } catch (error) {
    next(error);
  }
};

export const endSession = async (req, res, next) => {
  try {
    const { id } = req.params;
    const existing = await sessionModel.findById(id);

    if (!existing) {
      return res.status(404).json({
        success: false,
        message: 'Session not found.'
      });
    }
    if (existing.user_id !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Access denied to end this session.'
      });
    }

    const session = await sessionModel.endSession(id, req.user.id);
    return res.json({
      success: true,
      message: 'Session ended successfully.',
      session
    });
  } catch (error) {
    next(error);
  }
};

export const deleteSession = async (req, res, next) => {
  try {
    const { id } = req.params;
    const existing = await sessionModel.findById(id);

    if (!existing) {
      return res.status(404).json({
        success: false,
        message: 'Session not found.'
      });
    }
    if (existing.user_id !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Access denied to delete this session.'
      });
    }

    await sessionModel.deleteSession(id, req.user.id);
    return res.json({
      success: true,
      message: 'Session deleted successfully.'
    });
  } catch (error) {
    next(error);
  }
};
