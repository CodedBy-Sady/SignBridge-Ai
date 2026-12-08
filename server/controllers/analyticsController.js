import { analyticsModel } from '../models/analyticsModel.js';

export const getAnalyticsSummary = async (req, res, next) => {
  try {
    const summary = await analyticsModel.getUserSummary(req.user.id);
    return res.json({
      success: true,
      summary
    });
  } catch (error) {
    next(error);
  }
};

export const logSignEvent = async (req, res, next) => {
  try {
    const { session_id = null, gesture_label, gestures, lang = 'bdsl', confidence = 0.95, source = 'hybrid-classifier' } = req.body;
    const list = Array.isArray(gestures) ? gestures : gesture_label ? [gesture_label] : [];

    if (list.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'gesture_label or gestures array is required.'
      });
    }

    const events = await analyticsModel.recordEvents({
      userId: req.user.id,
      sessionId: session_id,
      gestures: list,
      lang,
      confidence,
      source
    });

    return res.status(201).json({
      success: true,
      logged: events.length,
      events
    });
  } catch (error) {
    next(error);
  }
};
