// Database initialization script
import { getDatabase } from './lib/sqlite.js';

console.log('🚀 Initializing SQLite database...');

try {
  const db = getDatabase();
  console.log('✅ Database initialized successfully!');
  console.log('📋 Database file created at: database.sqlite');
  process.exit(0);
} catch (error) {
  console.error('❌ Database initialization failed:', error);
  process.exit(1);
}
