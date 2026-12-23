require('dotenv').config();
const http = require('http');
const { Server } = require('socket.io');
const app = require('./app');
const connectDB = require('./config/db');
const setupProctorSocketHub = require('./sockets/proctorHub');

const PORT = process.env.PORT || 5000;

// Connect to MongoDB
connectDB();

const server = http.createServer(app);

// Setup Socket.io
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

setupProctorSocketHub(io);

server.listen(PORT, () => {
  console.log(`===============================================`);
  console.log(`HireGuard Core Backend Server running on port ${PORT}`);
  console.log(`Socket.io namespace: /proctor-stream active`);
  console.log(`Health check: http://localhost:${PORT}/health`);
  console.log(`===============================================`);
});

