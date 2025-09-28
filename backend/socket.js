const db = require('./models/db');

module.exports = (io) => {
  io.on('connection', (socket) => {
    socket.on('joinGroup', (groupId) => {
      socket.join(`group_${groupId}`);
      console.log(`User joined group ${groupId}`);
    });

    socket.on('sendMessage', async (msg) => {
      try {
        // Get user info from database
        const [users] = await db.query('SELECT username, is_anonymous FROM users WHERE id = ?', [msg.user_id]);
        const user = users[0];
        
        // Format message with proper sender info
        const formattedMsg = {
          ...msg,
          sender: user ? (user.is_anonymous ? 'Anonymous' : user.username) : 'Unknown',
          timestamp: new Date()
        };
        
        // Broadcast to all users in the group
        io.to(`group_${msg.group_id}`).emit('newMessage', formattedMsg);
        console.log(`Message sent to group ${msg.group_id}:`, formattedMsg.content);
      } catch (error) {
        console.error('Error handling message:', error);
      }
    });
  });
};
