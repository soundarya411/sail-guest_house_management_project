// Test MySQL connection
import mysql from 'mysql2/promise';

async function testConnection() {
  try {
    console.log('🔍 Testing XAMPP MySQL connection...');
    
    const connection = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: '',
      database: 'sail_guesthouse',
      port: 3306
    });

    console.log('✅ Connected to MySQL successfully!');
    
    // Test if users table exists and has data
    const [rows] = await connection.execute('SELECT * FROM users LIMIT 3');
    console.log('📋 Users found:', rows.length);
    
    if (rows.length > 0) {
      console.log('👤 Sample user:', rows[0].employeeId);
    }
    
    await connection.end();
    console.log('🔒 Connection closed');
    
  } catch (error) {
    console.error('❌ Connection failed:', error.message);
    console.log('💡 Make sure XAMPP MySQL is running and sail_guesthouse database exists');
  }
}

testConnection();
