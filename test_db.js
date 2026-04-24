const mysql = require('mysql2/promise');
const fs = require('fs');
async function run() {
    const c = await mysql.createConnection({ user: 'root', database: 'sail_guesthouse' });
    const [r] = await c.query('DESCRIBE booked_meals');
    fs.writeFileSync('cols_output.json', JSON.stringify(r, null, 2));
    c.end();
}
run();
