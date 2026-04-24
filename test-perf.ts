import mysql from 'mysql2/promise';

async function testConnection(host: string) {
    const start = Date.now();
    const conn = await mysql.createConnection({
        host,
        user: 'root',
        password: '',
        database: 'sail_guesthouse'
    });
    await conn.execute('SELECT 1');
    await conn.end();
    console.log(host + ' took ' + (Date.now() - start) + 'ms');
}

async function run() {
    await testConnection('localhost');
    await testConnection('127.0.0.1');
}

run().catch(console.error);
