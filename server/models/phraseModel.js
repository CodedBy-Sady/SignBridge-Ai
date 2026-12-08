import { getPool, getMemoryStore, getDbStatus } from '../config/db.js';

const parseTokensJson = (val) => {
  if (Array.isArray(val)) return val;
  if (!val) return [];
  try {
    const parsed = JSON.parse(val);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

export const phraseModel = {
  async findByUserId(userId, lang = '') {
    const { isConnected } = getDbStatus();
    const filterLang = String(lang || '').trim().toLowerCase();

    if (isConnected) {
      const sql = filterLang
        ? 'SELECT * FROM saved_phrases WHERE user_id = ? AND lang = ? ORDER BY use_count DESC, created_at DESC'
        : 'SELECT * FROM saved_phrases WHERE user_id = ? ORDER BY use_count DESC, created_at DESC';
      const params = filterLang ? [userId, filterLang] : [userId];
      const [rows] = await getPool().query(sql, params);
      return rows.map((r) => ({ ...r, tokens_json: parseTokensJson(r.tokens_json) }));
    }

    const store = getMemoryStore();
    return (store.saved_phrases || [])
      .filter((p) => p.user_id === userId && (!filterLang || (p.lang || '').toLowerCase() === filterLang))
      .sort((a, b) => (b.use_count || 0) - (a.use_count || 0) || new Date(b.created_at) - new Date(a.created_at));
  },

  async create({ id, userId, title, tokens = [], sentenceText, lang = 'bdsl', category = 'general' }) {
    const { isConnected } = getDbStatus();
    const now = new Date();
    const cleanTokens = Array.isArray(tokens) ? tokens : [];
    const cleanLang = String(lang || 'bdsl').slice(0, 16);

    if (isConnected) {
      await getPool().query(
        `INSERT INTO saved_phrases (id, user_id, title, tokens_json, sentence_text, lang, category, use_count, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, 0, ?, ?)`,
        [id, userId, title, JSON.stringify(cleanTokens), sentenceText, cleanLang, category, now, now]
      );
      return {
        id,
        user_id: userId,
        title,
        tokens_json: cleanTokens,
        sentence_text: sentenceText,
        lang: cleanLang,
        category,
        use_count: 0,
        created_at: now,
        updated_at: now
      };
    }

    const store = getMemoryStore();
    if (!store.saved_phrases) store.saved_phrases = [];
    const phrase = {
      id,
      user_id: userId,
      title,
      tokens_json: cleanTokens,
      sentence_text: sentenceText,
      lang: cleanLang,
      category,
      use_count: 0,
      created_at: now,
      updated_at: now
    };
    store.saved_phrases.unshift(phrase);
    return phrase;
  },

  async incrementUseCount(id, userId) {
    const { isConnected } = getDbStatus();
    const now = new Date();

    if (isConnected) {
      const [result] = await getPool().query(
        'UPDATE saved_phrases SET use_count = use_count + 1, updated_at = ? WHERE id = ? AND user_id = ?',
        [now, id, userId]
      );
      if (result.affectedRows === 0) return null;
      const [rows] = await getPool().query('SELECT * FROM saved_phrases WHERE id = ? LIMIT 1', [id]);
      if (!rows[0]) return null;
      return { ...rows[0], tokens_json: parseTokensJson(rows[0].tokens_json) };
    }

    const store = getMemoryStore();
    const phrase = (store.saved_phrases || []).find((p) => p.id === id && p.user_id === userId);
    if (!phrase) return null;
    phrase.use_count = (phrase.use_count || 0) + 1;
    phrase.updated_at = now;
    return phrase;
  },

  async deleteById(id, userId) {
    const { isConnected } = getDbStatus();
    if (isConnected) {
      const [result] = await getPool().query(
        'DELETE FROM saved_phrases WHERE id = ? AND user_id = ?',
        [id, userId]
      );
      return result.affectedRows > 0;
    }

    const store = getMemoryStore();
    const list = store.saved_phrases || [];
    const idx = list.findIndex((p) => p.id === id && p.user_id === userId);
    if (idx === -1) return false;
    list.splice(idx, 1);
    return true;
  }
};
