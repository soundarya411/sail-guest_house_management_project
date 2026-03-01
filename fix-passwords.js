// Fix the database passwords with proper hashing
import mysql from 'mysql2/promise';
import bcrypt from 'bcryptjs';

async function fixPasswords() {
  try {
    console.log('🔧 Fixing database passwords...');
    
    const connection = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: '',
      database: 'sail_guesthouse',
      port: 3306
    });

    // Hash the correct passwords
    const users = [
      { employeeId: 'SAIL_ADMIN', password: 'SAIL@2025' },
      { employeeId: 'ADMIN001', password: 'admin123' },
      { employeeId: 'EMP001', password: 'emp123' }
    ];

    for (const user of users) {
      const hashedPassword = await bcrypt.hash(user.password, 12);
      
      await connection.execute(
        'UPDATE users SET password = ? WHERE employeeId = ?',
        [hashedPassword, user.employeeId]
      );
      
      console.log(`✅ Updated password for ${user.employeeId}`);
    }
    
    await connection.end();
    console.log('🎉 All passwords fixed!');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

fixPasswords();
