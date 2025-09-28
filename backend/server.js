const express = require('express');
const http = require('http');
const socketIO = require('socket.io');
const cors = require('cors');

const app = express();
const server = http.createServer(app);
const io = socketIO(server, { cors: { origin: '*' } });

app.use(cors());
app.use(express.json());
app.use('/api/messages', require('./routes/messages'));

require('./socket')(io);

server.listen(3000, () => console.log('Server running on port 3000'));
