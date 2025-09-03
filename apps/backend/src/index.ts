import express from 'express';
import cors from 'cors';
import { createServer } from 'http';
import { Server } from 'socket.io';
import redisRoutes from './routes/redis';
import queueRoutes from './routes/queues';

const app = express();
const server = createServer(app);
const io = new Server(server, {
  cors: {
    origin: "http://localhost:3001",
    methods: ["GET", "POST"]
  }
});

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/redis', redisRoutes);
app.use('/queues', queueRoutes);

// Health check
app.get('/ping', (req, res) => {
  res.json({ message: 'Tedis Backend is running!' });
});

// Socket.io for real-time updates
io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);
  
  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

// Export io for use in other modules
export { io };

const PORT = process.env.PORT || 4000;

server.listen(PORT, () => {
  console.log(`🚀 Tedis Backend running on port ${PORT}`);
  console.log(`📡 Socket.io server ready`);
});