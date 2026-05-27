const bcrypt = require('bcrypt');

async function generateHash() {
    const hash = await bcrypt.hash('Admin@123', 10);
    console.log('Hashed password for Admin@123:', hash);
    console.log('\nUse this SQL to insert admin user:');
    console.log(`INSERT INTO users (username, email, password_hash, full_name, role) VALUES ('admin', 'admin@tuzamurane.com', '${hash}', 'System Administrator', 'admin');`);
}

generateHash();