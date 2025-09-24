import { Server as SocketServer } from 'socket.io';
import { Server as HttpServer } from 'http';
import { Chat } from '../models/Chat';

export const initializeSocket = (server: HttpServer) => {
  const io = new SocketServer(server, {
    cors: {
      origin: process.env.CLIENT_URL || 'http://localhost:5173',
      methods: ['GET', 'POST']
    }
  });

  const connectedUsers = new Map();

  io.on('connection', (socket) => {
    console.log('User connected:', socket.id);

    // User authentication
    socket.on('authenticate', (userId: string) => {
      connectedUsers.set(userId, socket.id);
      socket.join(`user_${userId}`);
    });

    // Join chat room
    socket.on('join_room', (roomId: string) => {
      socket.join(roomId);
    });

    // Handle messages
    socket.on('send_message', async (data: {
      from: string;
      to: string;
      message: string;
      roomId: string;
    }) => {
      try {
        // Save message to database
        const chat = new Chat({
          from: data.from,
          to: data.to,
          message: data.message,
          roomId: data.roomId
        });
        await chat.save();

        // Emit to room
        io.to(data.roomId).emit('receive_message', {
          ...data,
          createdAt: new Date()
        });
      } catch (error) {
        console.error('Message error:', error);
      }
    });

    // Handle booking updates
    socket.on('booking_update', (data: {
      bookingId: string;
      status: string;
      userId: string;
    }) => {
      io.to(`user_${data.userId}`).emit('booking_status', data);
    });

    // Handle disconnection
    socket.on('disconnect', () => {
      console.log('User disconnected:', socket.id);
      for (const [userId, socketId] of connectedUsers.entries()) {
        if (socketId === socket.id) {
          connectedUsers.delete(userId);
          break;
        }
      }
    });
  });

  return io;
};
