import { v4 as uuidv4 } from 'uuid';
import { getPool, getMemoryStore, getDbStatus } from '../config/db.js';

export const analyticsModel = {
  async recordEvents({ userId, sessionId = null, gestures = [], lang = 'bdsl', confidence = 0.95, source = 'sign-ai' }) {
    const cleanGestures = (Array.isArray(gestures) ? gestures : [gestures])
      .map((g) => String(g || '').trim())
      .filter(Boolean);

    if (cleanGestures.length === 0) return [];

    const { isConnected } = getDbStatus();
    const now = new Date();
    const cleanLang = String(lang || 'bdsl').toLowerCase().slice(0, 16);
    const cleanConf = Number.isFinite(Number(confidence)) ? Number(confidence) : 0.95;

    if (isConnected) {
      const inserted = [];
      for (const label of cleanGestures) {
        const id = uuidv4();
        await getPool().query(
          `INSERT INTO sign_analytics (id, user_id, session_id, gesture_label, lang, confidence, source, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          [id, userId, sessionId, label.slice(0, 120), cleanLang, cleanConf, String(source).slice(0, 60), now]
        );
        inserted.push({ id, user_id: userId, session_id: sessionId, gesture_label: label, lang: cleanLang, confidence: cleanConf, source, created_at: now });
      }
      return inserted;
    }

    const store = getMemoryStore();
    if (!store.sign_analytics) store.sign_analytics = [];
    const inserted = cleanGestures.map((label) => {
      const entry = {
        id: uuidv4(),
        user_id: userId,
        session_id: sessionId,
        gesture_label: label.slice(0, 120),
        lang: cleanLang,
        confidence: cleanConf,
        source: String(source).slice(0, 60),
        created_at: now
      };
      store.sign_analytics.push(entry);
      return entry;
    });
    return inserted;
  },

  async getUserSummary(userId) {
    const { isConnected } = getDbStatus();

    if (isConnected) {
      const pool = getPool();
      const [[sessStats]] = await pool.query(
        'SELECT COUNT(*) AS total_sessions FROM sessions WHERE user_id = ?',
        [userId]
      );
      const [[msgStats]] = await pool.query(
        `SELECT COUNT(m.id) AS total_messages
         FROM messages m
         INNER JOIN sessions s ON m.session_id = s.id
         WHERE s.user_id = ? AND m.sender_role <> 'system'`,
        [userId]
      );
      const [[phraseStats]] = await pool.query(
        'SELECT COUNT(*) AS total_saved_phrases FROM saved_phrases WHERE user_id = ?',
        [userId]
      );
      const [[signStats]] = await pool.query(
        `SELECT
           COUNT(*) AS total_signs_logged,
           COALESCE(AVG(confidence), 0) AS avg_confidence,
           SUM(CASE WHEN lang IN ('bdsl', 'bn', 'bangla') THEN 1 ELSE 0 END) AS bdsl_count,
           SUM(CASE WHEN lang NOT IN ('bdsl', 'bn', 'bangla') THEN 1 ELSE 0 END) AS asl_count
         FROM sign_analytics
         WHERE user_id = ?`,
        [userId]
      );
      const [topGestures] = await pool.query(
        `SELECT gesture_label, lang, COUNT(*) AS count
         FROM sign_analytics
         WHERE user_id = ?
         GROUP BY gesture_label, lang
         ORDER BY count DESC
         LIMIT 5`,
        [userId]
      );

      return {
        total_sessions: Number(sessStats?.total_sessions || 0),
        total_messages: Number(msgStats?.total_messages || 0),
        total_saved_phrases: Number(phraseStats?.total_saved_phrases || 0),
        total_signs_logged: Number(signStats?.total_signs_logged || 0),
        avg_confidence: Number(Number(signStats?.avg_confidence || 0).toFixed(4)),
        language_breakdown: {
          bdsl: Number(signStats?.bdsl_count || 0),
          asl: Number(signStats?.asl_count || 0)
        },
        top_gestures: topGestures.map((g) => ({
          gesture_label: g.gesture_label,
          lang: g.lang,
          count: Number(g.count)
        }))
      };
    }

    const store = getMemoryStore();
    const userSessions = (store.sessions || []).filter((s) => s.user_id === userId);
    const sessionIds = new Set(userSessions.map((s) => s.id));
    const userMessages = (store.messages || []).filter(
      (m) => sessionIds.has(m.session_id) && m.sender_role !== 'system'
    );
    const userPhrases = (store.saved_phrases || []).filter((p) => p.user_id === userId);
    const userSigns = (store.sign_analytics || []).filter((a) => a.user_id === userId);

    const totalSigns = userSigns.length;
    const avgConfidence =
      totalSigns > 0
        ? Number((userSigns.reduce((sum, a) => sum + Number(a.confidence || 0), 0) / totalSigns).toFixed(4))
        : 0;

    let bdslCount = 0;
    let aslCount = 0;
    const freqMap = new Map();

    for (const ev of userSigns) {
      const isBdsl = ['bdsl', 'bn', 'bangla'].includes((ev.lang || '').toLowerCase());
      if (isBdsl) bdslCount += 1;
      else aslCount += 1;

      const key = `${ev.gesture_label}::${ev.lang}`;
      const existing = freqMap.get(key) || { gesture_label: ev.gesture_label, lang: ev.lang, count: 0 };
      existing.count += 1;
      freqMap.set(key, existing);
    }

    const topGestures = Array.from(freqMap.values())
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    return {
      total_sessions: userSessions.length,
      total_messages: userMessages.length,
      total_saved_phrases: userPhrases.length,
      total_signs_logged: totalSigns,
      avg_confidence: avgConfidence,
      language_breakdown: {
        bdsl: bdslCount,
        asl: aslCount
      },
      top_gestures: topGestures
    };
  }
};
