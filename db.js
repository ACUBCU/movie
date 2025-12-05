const mysql = require('mysql2');

// 사용자님의 MySQL 접속 정보로 수정하세요
const pool = mysql.createPool({
    host: 'localhost',      
    user: 'root',     
    password: '1234', 
    database: 'moive', 
    waitForConnections: true,
    connectionLimit: 10
});

module.exports = pool.promise();