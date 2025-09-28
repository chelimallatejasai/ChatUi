const mysql = require('mysql2');
const pool = mysql.createPool({
  host: 'localhost',
  user: 'root',
  password: 'tejasai',
  database: 'chat_db'
});
module.exports = pool.promise();
