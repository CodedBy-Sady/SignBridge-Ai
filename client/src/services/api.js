import axios from 'axios';

/**
 * Returns dynamic API Base URL.
 * Supports custom server IP (useful for mobile APK testing over LAN)
 * or defaults to Vite proxy '/api'.
 */
export const getBaseURL = () => {
  if (typeof window !== 'undefined') {
    const customUrl = localStorage.getItem('signbridge_backend_url');
    if (customUrl && customUrl.trim()) {
      return customUrl.trim().replace(/\/+$/, '') + '/api';
    }
  }
  return import.meta.env.VITE_API_URL || '/api';
};

const api = axios.create({
  baseURL: getBaseURL(),
  timeout: 8000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request Interceptor: Attach JWT Token & Dynamic Base URL
api.interceptors.request.use(
  (config) => {
    config.baseURL = getBaseURL();
    const token = localStorage.getItem('signbridge_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor: Handle Authentication Expiry
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // Clear token if expired/invalid
      if (localStorage.getItem('signbridge_token')) {
        localStorage.removeItem('signbridge_token');
        localStorage.removeItem('signbridge_user');
      }
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  googleAuth: (data) => api.post('/auth/google', data),
  getMe: () => api.get('/auth/me'),
};

export const sessionAPI = {
  createSession: (data) => api.post('/sessions/start', data),
  getUserSessions: (q = '') => api.get('/sessions', { params: q ? { q } : undefined }),
  getSession: (id) => api.get(`/sessions/${id}`),
  postMessage: (sessionId, messageData) => api.post(`/sessions/${sessionId}/messages`, messageData),
  renameSession: (id, title) => api.patch(`/sessions/${id}`, { title }),
  endSession: (id) => api.patch(`/sessions/${id}/end`),
  deleteSession: (id) => api.delete(`/sessions/${id}`),
};

export const aiAPI = {
  reconstructSentence: (glosses, history = [], lang = 'asl') => api.post('/ai/reconstruct', { glosses, history, lang }),
  classifyLandmarks: (landmarks, lang = 'asl') => api.post('/ai/classify-landmarks', { landmarks, lang }),
  synthesizeTTS: (text, lang = 'auto') => api.post('/ai/tts', { text, lang }, { responseType: 'blob', timeout: 10000 }),
};

export const phraseAPI = {
  getPhrases: (lang = '') => api.get('/phrases', { params: lang ? { lang } : undefined }),
  createPhrase: (data) => api.post('/phrases', data),
  markPhraseUsed: (id) => api.patch(`/phrases/${id}/use`),
  deletePhrase: (id) => api.delete(`/phrases/${id}`),
};

export const analyticsAPI = {
  getSummary: () => api.get('/analytics/summary'),
  logEvent: (data) => api.post('/analytics/events', data),
};

export const profileAPI = {
  getMyProfile: () => api.get('/profile/me'),
  updateMyProfile: (data) => api.put('/profile/me', data),
  deleteAccount: () => api.delete('/profile/me'),
  checkUsername: (username) => api.get('/profile/check-username', { params: { username } }),
  updatePassword: (data) => api.put('/profile/password', data),
  heartbeat: () => api.post('/profile/presence/heartbeat'),
  setOffline: () => api.post('/profile/presence/offline'),
  getPublicProfile: (identifier) => api.get(`/profile/public/${encodeURIComponent(identifier)}`),
};

export default api;
