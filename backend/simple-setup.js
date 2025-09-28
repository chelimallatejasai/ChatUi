const mysql = require('mysql2');

const connection = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: 'tejasai'
});

connection.connect((err) => {
  if (err) {
    console.error('Error connecting:', err);
    return;
  }
  
  console.log('Connected to MySQL');
  
  // Create database
  connection.query('CREATE DATABASE IF NOT EXISTS chat_db', (err) => {
    if (err) {
      console.error('Error creating database:', err);
      return;
    }
    console.log('Database created');
    
    // Use database
    connection.query('USE chat_db', (err) => {
      if (err) {
        console.error('Error using database:', err);
        return;
      }
      
      // Create users table
      connection.query(`CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        username VARCHAR(255),
        is_anonymous BOOLEAN DEFAULT TRUE
      )`, (err) => {
        if (err) {
          console.error('Error creating users table:', err);
          return;
        }
        console.log('Users table created');
        
        // Create chat_groups table
        connection.query(`CREATE TABLE IF NOT EXISTS chat_groups (
          id INT AUTO_INCREMENT PRIMARY KEY,
          name VARCHAR(255)
        )`, (err) => {
          if (err) {
            console.error('Error creating chat_groups table:', err);
            return;
          }
          console.log('Chat groups table created');
          
          // Create messages table
          connection.query(`CREATE TABLE IF NOT EXISTS messages (
            id INT AUTO_INCREMENT PRIMARY KEY,
            group_id INT,
            user_id INT,
            content TEXT,
            timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
          )`, (err) => {
            if (err) {
              console.error('Error creating messages table:', err);
              return;
            }
            console.log('Messages table created');
            
            // Insert sample data
            connection.query(`INSERT IGNORE INTO chat_groups (id, name) VALUES (1, 'Fun Friday Group')`, (err) => {
              if (err) {
                console.error('Error inserting group:', err);
                return;
              }
              console.log('Group data inserted');
              
              connection.query(`INSERT IGNORE INTO users (id, username, is_anonymous) VALUES (1, 'Abhay Shukla', false)`, (err) => {
                if (err) {
                  console.error('Error inserting user 1:', err);
                  return;
                }
                console.log('User 1 inserted');
                
                connection.query(`INSERT IGNORE INTO users (id, username, is_anonymous) VALUES (2, NULL, true)`, (err) => {
                  if (err) {
                    console.error('Error inserting user 2:', err);
                    return;
                  }
                  console.log('User 2 inserted');
                  console.log('✅ Database setup complete!');
                  connection.end();
                });
              });
            });
          });
        });
      });
    });
  });
});
