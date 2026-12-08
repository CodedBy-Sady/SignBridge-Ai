import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

let pool = null;
let isConnected = false;

const DB_TABLES = ['users', 'sessions', 'messages', 'saved_phrases', 'sign_analytics'];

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
      lang: 'en',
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
      lang: 'asl',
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
      lang: 'en',
      raw_content: 'Hello! Nice to meet you too. How can I help you today?',
      final_content: 'Hello! Nice to meet you too. How can I help you today?',
      confidence_score: 0.98,
      timestamp: new Date(Date.now() - 2500000)
    }
  ],
  saved_phrases: [
    {
      id: 'phr-demo-bdsl-001',
      user_id: 'usr-demo-deaf-001',
      title: 'জরুরি ডাক্তার',
      tokens_json: ['ডাক্তার', 'চিকিৎসা', 'দুর্বল'],
      sentence_text: 'আমার শরীর খুব দুর্বল লাগছে, চিকিৎসার জন্য জরুরি একজন ডাক্তার প্রয়োজন।',
      lang: 'bdsl',
      category: 'medical',
      use_count: 3,
      created_at: new Date(Date.now() - 7200000),
      updated_at: new Date(Date.now() - 7200000)
    },
    {
      id: 'phr-demo-asl-001',
      user_id: 'usr-demo-deaf-001',
      title: 'Need Doctor',
      tokens_json: ['HELLO', 'HELP', 'DOCTOR'],
      sentence_text: 'Hello! Please help me, I urgently need a doctor.',
      lang: 'asl',
      category: 'medical',
      use_count: 2,
      created_at: new Date(Date.now() - 5400000),
      updated_at: new Date(Date.now() - 5400000)
    }
  ],
  sign_analytics: [
    {
      id: 'ana-demo-001',
      user_id: 'usr-demo-deaf-001',
      session_id: 'sess-demo-welcome-001',
      gesture_label: 'ডাক্তার',
      lang: 'bdsl',
      confidence: 0.94,
      source: 'hybrid-classifier',
      created_at: new Date(Date.now() - 3200000)
    },
    {
      id: 'ana-demo-002',
      user_id: 'usr-demo-deaf-001',
      session_id: 'sess-demo-welcome-001',
      gesture_label: 'চিকিৎসা',
      lang: 'bdsl',
      confidence: 0.96,
      source: 'hybrid-classifier',
      created_at: new Date(Date.now() - 3100000)
    },
    {
      id: 'ana-demo-003',
      user_id: 'usr-demo-deaf-001',
      session_id: 'sess-demo-welcome-001',
      gesture_label: 'HELLO',
      lang: 'asl',
      confidence: 0.95,
      source: 'hybrid-classifier',
      created_at: new Date(Date.now() - 3000000)
    }
  ]
};

const CORE_TABLE_DDL = [
  `CREATE TABLE IF NOT EXISTS \`users\` (
    \`id\` VARCHAR(36) NOT NULL,
    \`first_name\` VARCHAR(100) DEFAULT NULL,
    \`last_name\` VARCHAR(100) DEFAULT NULL,
    \`full_name\` VARCHAR(255) NOT NULL,
    \`username\` VARCHAR(60) DEFAULT NULL,
    \`email\` VARCHAR(255) NOT NULL,
    \`password_hash\` VARCHAR(255) DEFAULT NULL,
    \`google_id\` VARCHAR(255) DEFAULT NULL,
    \`avatar_url\` MEDIUMTEXT DEFAULT NULL,
    \`date_of_birth\` VARCHAR(20) DEFAULT NULL,
    \`gender\` VARCHAR(40) DEFAULT NULL,
    \`bio\` VARCHAR(200) DEFAULT NULL,
    \`role\` ENUM('deaf_user', 'hearing_user', 'admin') NOT NULL DEFAULT 'deaf_user',
    \`communication_type\` VARCHAR(40) DEFAULT 'Prefer not to say',
    \`preferred_language\` VARCHAR(40) DEFAULT 'English',
    \`sign_language\` VARCHAR(60) DEFAULT 'Bangla Sign Language',
    \`preferred_communication\` VARCHAR(40) DEFAULT 'Both',
    \`accessibility_preference\` VARCHAR(40) DEFAULT 'Captions',
    \`accessibility_settings\` JSON DEFAULT NULL,
    \`phone_number\` VARCHAR(30) DEFAULT NULL,
    \`country\` VARCHAR(100) DEFAULT NULL,
    \`location\` VARCHAR(150) DEFAULT NULL,
    \`profile_visibility\` ENUM('public', 'connections', 'private') NOT NULL DEFAULT 'public',
    \`show_email\` TINYINT(1) NOT NULL DEFAULT 0,
    \`show_phone\` TINYINT(1) NOT NULL DEFAULT 0,
    \`show_dob\` TINYINT(1) NOT NULL DEFAULT 1,
    \`show_online_status\` TINYINT(1) NOT NULL DEFAULT 1,
    \`is_verified\` TINYINT(1) NOT NULL DEFAULT 0,
    \`is_online\` TINYINT(1) NOT NULL DEFAULT 0,
    \`last_seen_at\` TIMESTAMP NULL DEFAULT NULL,
    \`created_at\` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    \`updated_at\` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (\`id\`),
    UNIQUE KEY \`idx_users_email\` (\`email\`),
    UNIQUE KEY \`idx_users_username\` (\`username\`),
    UNIQUE KEY \`idx_users_google_id\` (\`google_id\`)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  `CREATE TABLE IF NOT EXISTS \`sessions\` (
    \`id\` VARCHAR(36) NOT NULL,
    \`user_id\` VARCHAR(36) NOT NULL,
    \`title\` VARCHAR(255) NOT NULL DEFAULT 'Two-Way Conversation',
    \`status\` ENUM('active', 'ended') NOT NULL DEFAULT 'active',
    \`metadata\` JSON DEFAULT NULL,
    \`created_at\` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    \`ended_at\` TIMESTAMP NULL DEFAULT NULL,
    PRIMARY KEY (\`id\`),
    KEY \`idx_sessions_user_id\` (\`user_id\`),
    KEY \`idx_sessions_user_created\` (\`user_id\`, \`created_at\`),
    KEY \`idx_sessions_status\` (\`status\`),
    CONSTRAINT \`fk_sessions_user\` FOREIGN KEY (\`user_id\`)
      REFERENCES \`users\` (\`id\`) ON DELETE CASCADE ON UPDATE CASCADE
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  `CREATE TABLE IF NOT EXISTS \`messages\` (
    \`id\` VARCHAR(36) NOT NULL,
    \`session_id\` VARCHAR(36) NOT NULL,
    \`sender_role\` ENUM('deaf_user', 'hearing_user', 'system') NOT NULL,
    \`input_type\` ENUM('sign_ai', 'voice_stt', 'text') NOT NULL,
    \`lang\` VARCHAR(16) NOT NULL DEFAULT 'asl',
    \`raw_content\` TEXT DEFAULT NULL,
    \`final_content\` TEXT NOT NULL,
    \`confidence_score\` FLOAT DEFAULT NULL,
    \`timestamp\` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (\`id\`),
    KEY \`idx_messages_session_id\` (\`session_id\`),
    KEY \`idx_messages_lang\` (\`lang\`),
    KEY \`idx_messages_timestamp\` (\`timestamp\`),
    CONSTRAINT \`fk_messages_session\` FOREIGN KEY (\`session_id\`)
      REFERENCES \`sessions\` (\`id\`) ON DELETE CASCADE ON UPDATE CASCADE
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  `CREATE TABLE IF NOT EXISTS \`saved_phrases\` (
    \`id\` VARCHAR(36) NOT NULL,
    \`user_id\` VARCHAR(36) NOT NULL,
    \`title\` VARCHAR(120) NOT NULL,
    \`tokens_json\` JSON DEFAULT NULL,
    \`sentence_text\` TEXT NOT NULL,
    \`lang\` VARCHAR(16) NOT NULL DEFAULT 'bdsl',
    \`category\` VARCHAR(50) NOT NULL DEFAULT 'general',
    \`use_count\` INT NOT NULL DEFAULT 0,
    \`created_at\` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    \`updated_at\` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (\`id\`),
    KEY \`idx_phrases_user_id\` (\`user_id\`),
    KEY \`idx_phrases_user_lang\` (\`user_id\`, \`lang\`),
    CONSTRAINT \`fk_phrases_user\` FOREIGN KEY (\`user_id\`)
      REFERENCES \`users\` (\`id\`) ON DELETE CASCADE ON UPDATE CASCADE
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  `CREATE TABLE IF NOT EXISTS \`sign_analytics\` (
    \`id\` VARCHAR(36) NOT NULL,
    \`user_id\` VARCHAR(36) NOT NULL,
    \`session_id\` VARCHAR(36) DEFAULT NULL,
    \`gesture_label\` VARCHAR(120) NOT NULL,
    \`lang\` VARCHAR(16) NOT NULL DEFAULT 'bdsl',
    \`confidence\` FLOAT NOT NULL DEFAULT 0.95,
    \`source\` VARCHAR(60) NOT NULL DEFAULT 'hybrid-classifier',
    \`created_at\` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (\`id\`),
    KEY \`idx_analytics_user_id\` (\`user_id\`),
    KEY \`idx_analytics_session_id\` (\`session_id\`),
    KEY \`idx_analytics_user_lang\` (\`user_id\`, \`lang\`),
    CONSTRAINT \`fk_analytics_user\` FOREIGN KEY (\`user_id\`)
      REFERENCES \`users\` (\`id\`) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT \`fk_analytics_session\` FOREIGN KEY (\`session_id\`)
      REFERENCES \`sessions\` (\`id\`) ON DELETE SET NULL ON UPDATE CASCADE
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`
];

async function ensureDatabaseSchema(dbConfig) {
  // Ensure target database exists before opening connection pool against it
  const bootstrapConn = await mysql.createConnection({
    host: dbConfig.host,
    port: dbConfig.port,
    user: dbConfig.user,
    password: dbConfig.password
  });
  try {
    await bootstrapConn.query(
      `CREATE DATABASE IF NOT EXISTS \`${dbConfig.database}\` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
    );
  } finally {
    await bootstrapConn.end();
  }
}

async function ensureCoreTables() {
  if (!pool) return;
  for (const ddl of CORE_TABLE_DDL) {
    await pool.query(ddl);
  }
}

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
    await ensureDatabaseSchema(dbConfig);
    pool = mysql.createPool(dbConfig);
    const connection = await pool.getConnection();
    await connection.ping();
    connection.release();
    isConnected = true;

    await ensureCoreTables();
    await ensureProfileColumns();
    await ensureMessageAndSessionColumns();

    console.log(`[DB] Connected successfully to MySQL (${dbConfig.host}:${dbConfig.port}/${dbConfig.database})`);
    console.log(`[DB] Verified ${DB_TABLES.length} schema tables: ${DB_TABLES.join(', ')}`);
  } catch (error) {
    isConnected = false;
    console.warn(`[DB WARNING] MySQL connection could not be established: ${error.message}`);
    console.info(`[DB NOTICE] Operating in high-fidelity In-Memory Mock Mode (${DB_TABLES.join(', ')}).`);
  }
};

export const getDbStatus = () => ({
  isConnected,
  isInMemory: !isConnected,
  host: process.env.DB_HOST || 'localhost',
  database: process.env.DB_NAME || 'signbridge_db',
  tables: DB_TABLES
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

/**
 * Safely ensures newer columns/indexes exist on existing `messages` and `sessions` tables.
 */
async function ensureMessageAndSessionColumns() {
  if (!pool) return;
  const alterStatements = [
    "ALTER TABLE messages ADD COLUMN IF NOT EXISTS lang VARCHAR(16) NOT NULL DEFAULT 'asl'",
    "ALTER TABLE sessions ADD INDEX idx_sessions_user_created (user_id, created_at)"
  ];

  for (const sql of alterStatements) {
    try {
      await pool.query(sql);
    } catch {
      // Ignore if already present or older MySQL syntax
    }
  }
}
