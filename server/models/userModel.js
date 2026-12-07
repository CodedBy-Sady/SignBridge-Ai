import { getPool, getMemoryStore, getDbStatus } from '../config/db.js';

const ONLINE_TTL_MS = 2 * 60 * 1000; // 2 minutes heartbeat window

const parseJsonField = (val, fallback) => {
  if (!val) return fallback;
  if (typeof val === 'object') return val;
  try {
    return JSON.parse(val);
  } catch {
    return fallback;
  }
};

const splitName = (fullName = '') => {
  const parts = String(fullName).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return { first_name: '', last_name: '' };
  if (parts.length === 1) return { first_name: parts[0], last_name: '' };
  return { first_name: parts[0], last_name: parts.slice(1).join(' ') };
};

export const computePresence = (user) => {
  const showOnline = user?.show_online_status === undefined ? true : Boolean(user.show_online_status);
  const lastSeenMs = user?.last_seen_at ? new Date(user.last_seen_at).getTime() : 0;
  const isFresh = lastSeenMs > 0 && (Date.now() - lastSeenMs) <= ONLINE_TTL_MS;
  const isOnline = Boolean(user?.is_online) && isFresh;
  return {
    show_online_status: showOnline,
    is_online: isOnline,
    last_seen_at: user?.last_seen_at ? new Date(user.last_seen_at).toISOString() : null
  };
};

export const sanitizeUserProfile = (user) => {
  if (!user) return null;
  const { password_hash, ...rest } = user;
  const derived = splitName(rest.full_name || '');
  const first_name = rest.first_name ?? derived.first_name;
  const last_name = rest.last_name ?? derived.last_name;
  const presence = computePresence(rest);

  return {
    id: rest.id,
    first_name,
    last_name,
    full_name: rest.full_name || `${first_name} ${last_name}`.trim(),
    username: rest.username || null,
    email: rest.email,
    google_id: rest.google_id || null,
    has_password: Boolean(password_hash),
    avatar_url: rest.avatar_url || null,
    date_of_birth: rest.date_of_birth || '',
    gender: rest.gender || '',
    bio: rest.bio || '',
    role: rest.role || 'deaf_user',
    communication_type: rest.communication_type || 'Prefer not to say',
    preferred_language: rest.preferred_language || 'English',
    sign_language: rest.sign_language || 'Bangla Sign Language',
    preferred_communication: rest.preferred_communication || 'Both',
    accessibility_preference: rest.accessibility_preference || 'Captions',
    accessibility_settings: parseJsonField(rest.accessibility_settings, {
      highContrast: false,
      fontSize: 'normal',
      soundEffects: true,
      captionsEnabled: true,
      voiceOutputEnabled: true,
      themeMode: 'light',
      notificationsEnabled: true
    }),
    phone_number: rest.phone_number || '',
    country: rest.country || '',
    location: rest.location || '',
    profile_visibility: rest.profile_visibility || 'public',
    show_email: Boolean(rest.show_email),
    show_phone: Boolean(rest.show_phone),
    show_dob: rest.show_dob === undefined ? true : Boolean(rest.show_dob),
    show_online_status: presence.show_online_status,
    is_verified: Boolean(rest.is_verified),
    is_online: presence.is_online,
    last_seen_at: presence.last_seen_at,
    created_at: rest.created_at,
    updated_at: rest.updated_at
  };
};

export const userModel = {
  async findByEmail(email) {
    const { isConnected } = getDbStatus();
    if (isConnected) {
      const [rows] = await getPool().query('SELECT * FROM users WHERE email = ? LIMIT 1', [email]);
      return rows[0] || null;
    }
    const store = getMemoryStore();
    return store.users.find(u => u.email.toLowerCase() === email.toLowerCase()) || null;
  },

  async findById(id) {
    const { isConnected } = getDbStatus();
    if (isConnected) {
      const [rows] = await getPool().query('SELECT * FROM users WHERE id = ? LIMIT 1', [id]);
      return sanitizeUserProfile(rows[0] || null);
    }
    const store = getMemoryStore();
    const user = store.users.find(u => u.id === id);
    return sanitizeUserProfile(user || null);
  },

  async findRawById(id) {
    const { isConnected } = getDbStatus();
    if (isConnected) {
      const [rows] = await getPool().query('SELECT * FROM users WHERE id = ? LIMIT 1', [id]);
      return rows[0] || null;
    }
    const store = getMemoryStore();
    return store.users.find(u => u.id === id) || null;
  },

  async findByUsername(username, excludeUserId = null) {
    if (!username) return null;
    const normalized = String(username).trim().toLowerCase();
    const { isConnected } = getDbStatus();
    if (isConnected) {
      const sql = excludeUserId
        ? 'SELECT id, username FROM users WHERE LOWER(username) = ? AND id != ? LIMIT 1'
        : 'SELECT id, username FROM users WHERE LOWER(username) = ? LIMIT 1';
      const params = excludeUserId ? [normalized, excludeUserId] : [normalized];
      const [rows] = await getPool().query(sql, params);
      return rows[0] || null;
    }
    const store = getMemoryStore();
    return store.users.find(
      u => u.username && u.username.toLowerCase() === normalized && u.id !== excludeUserId
    ) || null;
  },

  async findPublicProfile(identifier) {
    if (!identifier) return null;
    const normalized = String(identifier).trim().toLowerCase();
    const { isConnected } = getDbStatus();
    let user = null;
    if (isConnected) {
      const [rows] = await getPool().query(
        'SELECT * FROM users WHERE LOWER(username) = ? OR id = ? LIMIT 1',
        [normalized, identifier]
      );
      user = rows[0] || null;
    } else {
      const store = getMemoryStore();
      user = store.users.find(
        u => (u.username && u.username.toLowerCase() === normalized) || u.id === identifier
      ) || null;
    }
    if (!user) return null;
    const safe = sanitizeUserProfile(user);
    if (safe.profile_visibility === 'private') {
      return {
        id: safe.id,
        username: safe.username,
        full_name: safe.full_name,
        profile_visibility: 'private',
        is_private: true
      };
    }

    // Never expose private contact details (email / phone) on public profiles
    return {
      id: safe.id,
      first_name: safe.first_name,
      last_name: safe.last_name,
      full_name: safe.full_name,
      username: safe.username,
      avatar_url: safe.avatar_url,
      bio: safe.bio,
      role: safe.role,
      communication_type: safe.communication_type,
      preferred_language: safe.preferred_language,
      sign_language: safe.sign_language,
      preferred_communication: safe.preferred_communication,
      accessibility_preference: safe.accessibility_preference,
      country: safe.country,
      location: safe.location,
      profile_visibility: safe.profile_visibility,
      is_online: safe.show_online_status ? safe.is_online : false,
      last_seen_at: safe.show_online_status ? safe.last_seen_at : null,
      presence_hidden: !safe.show_online_status
    };
  },

  async findByGoogleId(googleId) {
    const { isConnected } = getDbStatus();
    if (isConnected) {
      const [rows] = await getPool().query('SELECT * FROM users WHERE google_id = ? LIMIT 1', [googleId]);
      return rows[0] || null;
    }
    const store = getMemoryStore();
    return store.users.find(u => u.google_id === googleId) || null;
  },

  async create({ id, full_name, email, password_hash = null, google_id = null, avatar_url = null, role = 'deaf_user' }) {
    const { isConnected } = getDbStatus();
    const now = new Date();
    const { first_name, last_name } = splitName(full_name);
    const baseUsername = (email ? email.split('@')[0] : 'user')
      .toLowerCase()
      .replace(/[^a-z0-9_]/g, '_')
      .slice(0, 20);
    const defaultUsername = `${baseUsername}_${String(id).slice(0, 4)}`;

    if (isConnected) {
      await getPool().query(
        `INSERT INTO users (id, first_name, last_name, full_name, username, email, password_hash, google_id, avatar_url, role, is_online, last_seen_at, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?)`,
        [id, first_name, last_name, full_name, defaultUsername, email, password_hash, google_id, avatar_url, role, now, now, now]
      );
      return await this.findById(id);
    }

    const store = getMemoryStore();
    const newUser = {
      id,
      first_name,
      last_name,
      full_name,
      username: defaultUsername,
      email,
      password_hash,
      google_id,
      avatar_url,
      date_of_birth: '',
      gender: '',
      bio: '',
      role,
      communication_type: role === 'deaf_user' ? 'Deaf' : role === 'hearing_user' ? 'Hearing' : 'Prefer not to say',
      preferred_language: 'English',
      sign_language: 'Bangla Sign Language',
      preferred_communication: 'Both',
      accessibility_preference: 'Captions',
      accessibility_settings: {
        highContrast: false,
        fontSize: 'normal',
        soundEffects: true
      },
      phone_number: '',
      country: '',
      location: '',
      profile_visibility: 'public',
      show_email: false,
      show_phone: false,
      show_online_status: true,
      is_online: true,
      last_seen_at: now.toISOString(),
      created_at: now,
      updated_at: now
    };
    store.users.push(newUser);
    return sanitizeUserProfile(newUser);
  },

  async updateProfile(id, updates) {
    const { isConnected } = getDbStatus();
    const now = new Date();

    if (isConnected) {
      const fields = [];
      const values = [];
      const allowedColumns = [
        'first_name', 'last_name', 'full_name', 'username', 'email', 'avatar_url',
        'date_of_birth', 'gender', 'bio', 'communication_type',
        'preferred_language', 'sign_language', 'preferred_communication',
        'accessibility_preference', 'accessibility_settings', 'phone_number',
        'country', 'location', 'profile_visibility', 'show_email',
        'show_phone', 'show_dob', 'show_online_status'
      ];

      for (const col of allowedColumns) {
        if (updates[col] !== undefined) {
          fields.push(`${col} = ?`);
          if (col === 'accessibility_settings' && typeof updates[col] === 'object') {
            values.push(JSON.stringify(updates[col]));
          } else if (['show_email', 'show_phone', 'show_dob', 'show_online_status'].includes(col)) {
            values.push(updates[col] ? 1 : 0);
          } else {
            values.push(updates[col]);
          }
        }
      }

      if (fields.length > 0) {
        fields.push('updated_at = ?');
        values.push(now, id);
        await getPool().query(`UPDATE users SET ${fields.join(', ')} WHERE id = ?`, values);
      }
      return await this.findById(id);
    }

    const store = getMemoryStore();
    const user = store.users.find(u => u.id === id);
    if (!user) return null;
    Object.assign(user, updates, { updated_at: now });
    return sanitizeUserProfile(user);
  },

  async updatePassword(id, passwordHash) {
    const { isConnected } = getDbStatus();
    const now = new Date();
    if (isConnected) {
      await getPool().query('UPDATE users SET password_hash = ?, updated_at = ? WHERE id = ?', [passwordHash, now, id]);
      return true;
    }
    const store = getMemoryStore();
    const user = store.users.find(u => u.id === id);
    if (user) {
      user.password_hash = passwordHash;
      user.updated_at = now;
      return true;
    }
    return false;
  },

  async deleteById(id) {
    const { isConnected } = getDbStatus();
    if (isConnected) {
      await getPool().query('DELETE FROM users WHERE id = ?', [id]);
      return true;
    }
    const store = getMemoryStore();
    const idx = store.users.findIndex(u => u.id === id);
    if (idx !== -1) {
      store.users.splice(idx, 1);
      return true;
    }
    return false;
  },

  async updatePresence(id, isOnline) {
    const { isConnected } = getDbStatus();
    const now = new Date();
    if (isConnected) {
      await getPool().query(
        'UPDATE users SET is_online = ?, last_seen_at = ? WHERE id = ?',
        [isOnline ? 1 : 0, now, id]
      );
      return { is_online: Boolean(isOnline), last_seen_at: now.toISOString() };
    }
    const store = getMemoryStore();
    const user = store.users.find(u => u.id === id);
    if (user) {
      user.is_online = Boolean(isOnline);
      user.last_seen_at = now.toISOString();
      return { is_online: user.is_online, last_seen_at: user.last_seen_at };
    }
    return null;
  },

  async updateGoogleId(id, googleId, avatarUrl) {
    const { isConnected } = getDbStatus();
    if (isConnected) {
      await getPool().query('UPDATE users SET google_id = ?, avatar_url = COALESCE(?, avatar_url) WHERE id = ?', [googleId, avatarUrl, id]);
      return;
    }
    const store = getMemoryStore();
    const user = store.users.find(u => u.id === id);
    if (user) {
      user.google_id = googleId;
      if (avatarUrl) user.avatar_url = avatarUrl;
    }
  }
};

