const { MongoClient } = require('mongodb');
const mysql = require('mysql2/promise');

async function resetDB() {
  console.log('--- RESETTING DATABASES ---');

  // 1. Reset MySQL
  try {
    const connection = await mysql.createConnection({
      host: '127.0.0.1',
      user: 'root',
      password: '',
      database: 'sail_guesthouse'
    });
    
    await connection.execute('TRUNCATE TABLE booked_meals');
    await connection.execute('DELETE FROM bookings');
    await connection.execute('ALTER TABLE bookings AUTO_INCREMENT = 1');
    await connection.end();
    console.log('✅ MySQL bookings table reset to ID 1');
  } catch (err) {
    console.error('❌ MySQL Reset Failed:', err.message);
  }

  // 2. Reset MongoDB
  try {
    const uri = "mongodb://localhost:27017";
    const client = new MongoClient(uri);
    await client.connect();
    const db = client.db("test"); // Assuming the db name is 'test' or similar
    const result = await db.collection("bookings").deleteMany({});
    await client.close();
    console.log(`✅ MongoDB bookings cleared: ${result.deletedCount} items removed`);
  } catch (err) {
    // try different db name
     try {
        const client = new MongoClient("mongodb://localhost:27017");
        await client.connect();
        const db = client.db("sail_guesthouse");
        const result = await db.collection("bookings").deleteMany({});
        await client.close();
        console.log(`✅ MongoDB (sail_guesthouse) bookings cleared: ${result.deletedCount} items removed`);
      } catch(e) {
         console.error('❌ MongoDB Reset Failed:', err.message);
      }
  }
}

resetDB();
