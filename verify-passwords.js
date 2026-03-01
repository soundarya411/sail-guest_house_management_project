// Quick verification of the database passwords
import mysql from 'mysql2/promise';
import bcrypt from 'bcryptjs';

async function verifyPasswords() {
  try {
    console.log('🔍 Verifying stored passwords...');
    
    const connection = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: '',
      database: 'sail_guesthouse',
      port: 3306
    });

    const [rows] = await connection.execute('SELECT employeeId, password FROM users');
    
    for (const user of rows) {
      console.log(`\n👤 User: ${user.employeeId}`);
      
      let testPassword = '';
      switch(user.employeeId) {
        case 'SAIL_ADMIN':
          testPassword = 'SAIL@2025';
          break;
        case 'ADMIN001':
          testPassword = 'admin123';
          break;
        case 'EMP001':
          testPassword = 'emp123';
          break;
      }
      
      if (testPassword) {
        const isValid = await bcrypt.compare(testPassword, user.password);
        console.log(`   Password "${testPassword}": ${isValid ? '✅ VALID' : '❌ INVALID'}`);
      }
    }
    
    await connection.end();
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

verifyPasswords();
