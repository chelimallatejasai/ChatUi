const mysql = require('mysql2');

// Create connection without specifying database first
const connection = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: 'tejasai'
});

// Connect and create database and tables
connection.connect((err) => {
  if (err) {
    console.error('Error connecting to MySQL:', err);
    return;
  }
  
  console.log('Connected to MySQL server');
  
  // Create database
  connection.query('CREATE DATABASE IF NOT EXISTS chat_db', (err) => {
    if (err) {
      console.error('Error creating database:', err);
      return;
    }
    console.log('Database chat_db created or already exists');
    
    // Use the database
    connection.query('USE chat_db', (err) => {
      if (err) {
        console.error('Error using database:', err);
        return;
      }
      
      // Create tables one by one
      const createUsersTable = `CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        username VARCHAR(255),
        is_anonymous BOOLEAN DEFAULT TRUE
      )`;
      
      const createGroupsTable = `CREATE TABLE IF NOT EXISTS chat_groups (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255)
      )`;
      
      const createMessagesTable = `CREATE TABLE IF NOT EXISTS messages (
        id INT AUTO_INCREMENT PRIMARY KEY,
        group_id INT,
        user_id INT,
        content TEXT,
        timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
      )`;
      
      // Create tables one by one
      connection.query(createUsersTable, (err) => {
        if (err) {
          console.error('Error creating users table:', err);
          return;
        }
        console.log('Users table created');
        
        connection.query(createGroupsTable, (err) => {
          if (err) {
            console.error('Error creating groups table:', err);
            return;
          }
          console.log('Groups table created');
          
          connection.query(createMessagesTable, (err) => {
            if (err) {
              console.error('Error creating messages table:', err);
              return;
            }
            console.log('Messages table created');
            
            // Insert sample data
            const insertData = `
              INSERT IGNORE INTO chat_groups (id, name) VALUES (1, 'Fun Friday Group');
              INSERT IGNORE INTO users (id, username, is_anonymous) VALUES (1, 'Abhay Shukla', false);
              INSERT IGNORE INTO users (id, username, is_anonymous) VALUES (2, NULL, true);
            `;
            
            connection.query(insertData, (err) => {
              if (err) {
                console.error('Error inserting data:', err);
                return;
              }
              console.log('Sample data inserted successfully');
              console.log('Database setup complete!');
              connection.end();
            });
          });
        });
      });
    });
  });
});
