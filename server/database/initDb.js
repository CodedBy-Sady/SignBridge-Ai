import { initializeDatabase, getDbStatus, getMemoryStore } from '../config/db.js';

/**
 * Standalone database schema bootstrap & health verification script.
 * Usage: npm run db:init --prefix server
 */
const runDbInit = async () => {
  console.log('=======================================================');
  console.log('🗄️  SignBridge AI Database Bootstrap & Verification');
  console.log('=======================================================');

  await initializeDatabase();
  const status = getDbStatus();

  if (status.isConnected) {
    console.log(`✅ Mode: MySQL Connected (${status.host}/${status.database})`);
  } else {
    const mem = getMemoryStore();
    console.log('ℹ️  Mode: In-Memory Mock Store (MySQL offline)');
    console.log(
      `📊 Seeded records -> users: ${mem.users.length}, sessions: ${mem.sessions.length}, messages: ${mem.messages.length}, saved_phrases: ${mem.saved_phrases.length}, sign_analytics: ${mem.sign_analytics.length}`
    );
  }

  console.log(`📋 Tables Ready (${status.tables.length}): ${status.tables.join(', ')}`);
  console.log('=======================================================');
  process.exit(0);
};

runDbInit().catch((err) => {
  console.error('❌ Database bootstrap failed:', err);
  process.exit(1);
});
