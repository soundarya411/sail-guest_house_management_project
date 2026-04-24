const mysql = require('mysql2/promise');

async function check() {
  const connection = await mysql.createConnection({
    host: '127.0.0.1',
    user: 'root',
    password: '',
    database: 'sail_guesthouse'
  });
  const [rows] = await connection.execute('SELECT id FROM bookings ORDER BY id DESC LIMIT 5');
  console.log('Last 5 IDs:', rows);
  await connection.end();
}
check();
