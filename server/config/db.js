import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

let pool = null;
let isConnected = false;

// In-Memory store fallback if MySQL is not yet configured or reachable
const inMemoryStore = {
  users: [
    {
      id: 'usr-demo-deaf-001',
      first_name: 'Alex',
      last_name: 'Rivera',
      full_name: 'Alex Rivera',
      username: 'alex_rivera',
      email: 'alex.deaf@signbridge.ai',
      // bcrypt hash for 'Password123!'
      password_hash: '$2a$10$pIELCaycj9YQd6uBOlKNJOOCMldhddFnDpzzjc5k.7UjYiyZlUZqG',
      google_id: null,
      avatar_url: null,
      date_of_birth: '1997-04-12',
      gender: 'Prefer not to say',
      bio: 'Using SignBridge AI for smooth two-way sign and caption conversations.',
      role: 'deaf_user',
      communication_type: 'Deaf',
      preferred_language: 'English',
      sign_language: 'ASL',
      preferred_communication: 'Sign Language',
      accessibility_preference: 'Captions',
      accessibility_settings: {
        highContrast: false,
        fontSize: 'normal',
        soundEffects: true
      },
      phone_number: '',
      country: 'United States',
      location: 'Austin, TX',
      profile_visibility: 'public',
      show_email: false,
      show_phone: false,
      show_online_status: true,
      is_online: false,
      last_seen_at: new Date(Date.now() - 10 * 60 * 1000).toISOString(),
      created_at: new Date(),
      updated_at: new Date()
    },
    {
      id: 'usr-demo-hearing-002',
      first_name: 'Sarah',
      last_name: 'Chen',
      full_name: 'Sarah Chen',
      username: 'sarah_chen',
      email: 'sarah.hearing@signbridge.ai',
      password_hash: '$2a$10$pIELCaycj9YQd6uBOlKNJOOCMldhddFnDpzzjc5k.7UjYiyZlUZqG',
      google_id: null,
      avatar_url: null,
      date_of_birth: '1995-09-20',
      gender: 'Female',
      bio: 'Community volunteer and accessibility advocate.',
      role: 'hearing_user',
      communication_type: 'Hearing',
      preferred_language: 'Bengali',
      sign_language: 'Bangla Sign Language',
      preferred_communication: 'Both',
      accessibility_preference: 'Voice Output',
      accessibility_settings: {
        highContrast: false,
        fontSize: 'normal',
        soundEffects: true
      },
      phone_number: '',
      country: 'Bangladesh',
      location: 'Dhaka',
      profile_visibility: 'public',
      show_email: false,
      show_phone: false,
      show_online_status: true,
      is_online: false,
      last_seen_at: new Date(Date.now() - 25 * 60 * 1000).toISOString(),
      created_at: new Date(),
      updated_at: new Date()
    }
  ],
  sessions: [
    {
      id: 'sess-demo-welcome-001',
      user_id: 'usr-demo-deaf-001',
      title: 'Welcome Demonstration Dialogue',
      status: 'active',
      created_at: new Date(Date.now() - 3600000),
      ended_at: null
    }
  ],
  messages: [
    {
      id: 'msg-demo-001',
      session_id: 'sess-demo-welcome-001',
      sender_role: 'system',
      input_type: 'text',
      raw_content: 'Session initialized',
      final_content: 'SignBridge AI session started. Ready for two-way communication.',
      confidence_score: 1.00,
      timestamp: new Date(Date.now() - 3500000)
    },
    {
      id: 'msg-demo-002',
      session_id: 'sess-demo-welcome-001',
      sender_role: 'deaf_user',
      input_type: 'sign_ai',
      raw_content: 'HELLO MEET NICE',
      final_content: 'Hello! It is very nice to meet you.',
      confidence_score: 0.94,
      timestamp: new Date(Date.now() - 3000000)
    },
    {
      id: 'msg-demo-003',
      session_id: 'sess-demo-welcome-001',
      sender_role: 'hearing_user',
      input_type: 'voice_stt',
      raw_content: 'Hello! Nice to meet you too. How can I help you today?',
      final_content: 'Hello! Nice to meet you too. How can I help you today?',
      confidence_score: 0.98,
      timestamp: new Date(Date.now() - 2500000)
    }
  ]
};

export const initializeDatabase = async () => {
  const dbConfig = {
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '3306', 10),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'signbridge_db',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
  };

  try {
    pool = mysql.createPool(dbConfig);
    const connection = await pool.getConnection();
    await connection.ping();
    connection.release();
    isConnected = true;
    await ensureProfileColumns();
    console.log(`[DB] Connected successfully to MySQL (${dbConfig.host}:${dbConfig.port}/${dbConfig.database})`);
  } catch (error) {
    isConnected = false;
    console.warn(`[DB WARNING] MySQL connection could not be established: ${error.message}`);
    console.info(`[DB NOTICE] Operating in high-fidelity In-Memory Mock Mode. You can test all routes, auth, and sessions without an active MySQL server.`);
  }
};

export const getDbStatus = () => ({
  isConnected,
  isInMemory: !isConnected,
  host: process.env.DB_HOST || 'localhost',
  database: process.env.DB_NAME || 'signbridge_db'
});

export const getPool = () => pool;
export const getMemoryStore = () => inMemoryStore;

/**
 * Safely ensures profile columns exist on existing MySQL `users` tables.
 */
async function ensureProfileColumns() {
  if (!pool) return;
  const alterStatements = [
    "ALTER TABLE users MODIFY COLUMN avatar_url MEDIUMTEXT DEFAULT NULL",
    "ALTER TABLE users ADD COLUMN IF NOT EXISTS first_name VARCHAR(100) DEFAULT NULL",
    "ALTER TABLE users ADD COLUMN IF NOT EXISTS last_name VARCHAR(100) DEFAULT NULL",
    "ALTER TABLE users ADD COLUMN IF NOT EXISTS username VARCHAR(60) DEFAULT NULL",
    "ALTER TABLE users ADD COLUMN IF NOT EXISTS date_of_birth VARCHAR(20) DEFAULT NULL",
    "ALTER TABLE users ADD COLUMN IF NOT EXISTS gender VARCHAR(40) DEFAULT NULL",
    "ALTER TABLE users ADD COLUMN IF NOT EXISTS bio VARCHAR(200) DEFAULT NULL",
    "ALTER TABLE users ADD COLUMN IF NOT EXISTS communication_type VARCHAR(40) DEFAULT 'Prefer not to say'",
    "ALTER TABLE users MODIFY COLUMN preferred_language VARCHAR(40) DEFAULT 'English'",
    "ALTER TABLE users ADD COLUMN IF NOT EXISTS sign_language VARCHAR(60) DEFAULT 'Bangla Sign Language'",
    "ALTER TABLE users ADD COLUMN IF NOT EXISTS preferred_communication VARCHAR(40) DEFAULT 'Both'",
    "ALTER TABLE users ADD COLUMN IF NOT EXISTS accessibility_preference VARCHAR(40) DEFAULT 'Captions'",
    "ALTER TABLE users ADD COLUMN IF NOT EXISTS accessibility_settings JSON DEFAULT NULL",
    "ALTER TABLE users ADD COLUMN IF NOT EXISTS phone_number VARCHAR(30) DEFAULT NULL",
    "ALTER TABLE users ADD COLUMN IF NOT EXISTS country VARCHAR(100) DEFAULT NULL",
    "ALTER TABLE users ADD COLUMN IF NOT EXISTS location VARCHAR(150) DEFAULT NULL",
    "ALTER TABLE users ADD COLUMN IF NOT EXISTS profile_visibility ENUM('public', 'connections', 'private') NOT NULL DEFAULT 'public'",
    "ALTER TABLE users ADD COLUMN IF NOT EXISTS show_email TINYINT(1) NOT NULL DEFAULT 0",
    "ALTER TABLE users ADD COLUMN IF NOT EXISTS show_phone TINYINT(1) NOT NULL DEFAULT 0",
    "ALTER TABLE users ADD COLUMN IF NOT EXISTS show_dob TINYINT(1) NOT NULL DEFAULT 1",
    "ALTER TABLE users ADD COLUMN IF NOT EXISTS show_online_status TINYINT(1) NOT NULL DEFAULT 1",
    "ALTER TABLE users ADD COLUMN IF NOT EXISTS is_verified TINYINT(1) NOT NULL DEFAULT 0",
    "ALTER TABLE users ADD COLUMN IF NOT EXISTS is_online TINYINT(1) NOT NULL DEFAULT 0",
    "ALTER TABLE users ADD COLUMN IF NOT EXISTS last_seen_at TIMESTAMP NULL DEFAULT NULL"
  ];

  for (const sql of alterStatements) {
    try {
      await pool.query(sql);
    } catch {
      // Ignore if MySQL version doesn't support IF NOT EXISTS or column already exists
    }
  }
}
