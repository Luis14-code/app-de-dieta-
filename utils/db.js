// utils/db.js
const mysql = require('mysql2/promise');
require('dotenv').config(); // Para carregar variáveis localmente

// O Railway injeta as variáveis de ambiente automaticamente
const pool = mysql.createPool({
    host: process.env.MYSQLHOST,
    user: process.env.MYSQLUSER,
    password: process.env.MYSQLPASSWORD,
    database: process.env.MYSQLDATABASE,
    port: process.env.MYSQLPORT,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

module.exports = pool;
