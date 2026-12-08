import { getPool, getMemoryStore, getDbStatus } from '../config/db.js';

export const sessionModel = {
  async create({ id, userId, title = 'Two-Way Conversation', status = 'active', metadata = null }) {
    const { isConnected } = getDbStatus();
    const now = new Date();
    if (isConnected) {
      await getPool().query(
        `INSERT INTO sessions (id, user_id, title, status, metadata, created_at)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [id, userId, title, status, metadata ? JSON.stringify(metadata) : null, now]
      );
      return { id, user_id: userId, title, status, metadata, created_at: now, ended_at: null };
    }

    const store = getMemoryStore();
    const newSession = {
      id,
      user_id: userId,
      title,
      status,
      metadata,
      created_at: now,
      ended_at: null
    };
    store.sessions.push(newSession);
    return newSession;
  },

  async findById(id) {
    const { isConnected } = getDbStatus();
    if (isConnected) {
      const [rows] = await getPool().query('SELECT * FROM sessions WHERE id = ? LIMIT 1', [id]);
      return rows[0] || null;
    }
    const store = getMemoryStore();
    return store.sessions.find((s) => s.id === id) || null;
  },

  async findByUserId(userId, searchQuery = '') {
    const { isConnected } = getDbStatus();
    const q = String(searchQuery || '').trim();

    if (isConnected) {
      if (q) {
        const likePattern = `%${q}%`;
        const [rows] = await getPool().query(
          `SELECT s.*, COUNT(m.id) AS message_count
           FROM sessions s
           LEFT JOIN messages m ON s.id = m.session_id
           WHERE s.user_id = ?
             AND (
               s.title LIKE ?
               OR EXISTS (
                 SELECT 1 FROM messages m2
                 WHERE m2.session_id = s.id
                   AND (m2.final_content LIKE ? OR m2.raw_content LIKE ?)
               )
             )
           GROUP BY s.id
           ORDER BY s.created_at DESC`,
          [userId, likePattern, likePattern, likePattern]
        );
        return rows;
      }

      const [rows] = await getPool().query(
        `SELECT s.*, COUNT(m.id) AS message_count
         FROM sessions s
         LEFT JOIN messages m ON s.id = m.session_id
         WHERE s.user_id = ?
         GROUP BY s.id
         ORDER BY s.created_at DESC`,
        [userId]
      );
      return rows;
    }

    const store = getMemoryStore();
    const lowerQ = q.toLowerCase();
    return store.sessions
      .filter((s) => {
        if (s.user_id !== userId) return false;
        if (!lowerQ) return true;
        if ((s.title || '').toLowerCase().includes(lowerQ)) return true;
        return store.messages.some(
          (m) =>
            m.session_id === s.id &&
            ((m.final_content || '').toLowerCase().includes(lowerQ) ||
              (m.raw_content || '').toLowerCase().includes(lowerQ))
        );
      })
      .map((s) => ({
        ...s,
        message_count: store.messages.filter((m) => m.session_id === s.id).length
      }))
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  },

  async renameSession(id, userId, title) {
    const cleanTitle = String(title || '').trim();
    const { isConnected } = getDbStatus();
    if (isConnected) {
      const [result] = await getPool().query(
        'UPDATE sessions SET title = ? WHERE id = ? AND user_id = ?',
        [cleanTitle, id, userId]
      );
      if (result.affectedRows === 0) return null;
      return this.findById(id);
    }

    const store = getMemoryStore();
    const session = store.sessions.find((s) => s.id === id && s.user_id === userId);
    if (!session) return null;
    session.title = cleanTitle;
    return session;
  },

  async endSession(id, userId = null) {
    const { isConnected } = getDbStatus();
    const now = new Date();
    if (isConnected) {
      const sql = userId
        ? 'UPDATE sessions SET status = "ended", ended_at = ? WHERE id = ? AND user_id = ?'
        : 'UPDATE sessions SET status = "ended", ended_at = ? WHERE id = ?';
      const params = userId ? [now, id, userId] : [now, id];
      const [result] = await getPool().query(sql, params);
      if (result.affectedRows === 0) return null;
      return this.findById(id);
    }

    const store = getMemoryStore();
    const session = store.sessions.find((s) => s.id === id && (!userId || s.user_id === userId));
    if (!session) return null;
    session.status = 'ended';
    session.ended_at = now;
    return session;
  },

  async deleteSession(id, userId) {
    const { isConnected } = getDbStatus();
    if (isConnected) {
      const [result] = await getPool().query(
        'DELETE FROM sessions WHERE id = ? AND user_id = ?',
        [id, userId]
      );
      return result.affectedRows > 0;
    }

    const store = getMemoryStore();
    const idx = store.sessions.findIndex((s) => s.id === id && s.user_id === userId);
    if (idx === -1) return false;
    store.sessions.splice(idx, 1);
    store.messages = store.messages.filter((m) => m.session_id !== id);
    return true;
  }
};
