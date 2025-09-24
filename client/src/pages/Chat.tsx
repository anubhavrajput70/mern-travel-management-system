import { useEffect, useState, useRef } from 'react';
import { useSelector } from 'react-redux';
import {
  Container,
  Paper,
  Box,
  Typography,
  TextField,
  Button,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  Avatar,
  Divider,
} from '@mui/material';
import { io, Socket } from 'socket.io-client';
import { RootState } from '../redux/store';

interface Message {
  _id: string;
  from: string;
  message: string;
  createdAt: string;
}

const Chat = () => {
  const { user } = useSelector((state: RootState) => state.auth);
  const [socket, setSocket] = useState<Socket | null>(null);
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [connected, setConnected] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const newSocket = io(process.env.REACT_APP_API_URL || 'http://localhost:5000', {
      auth: {
        userId: user?._id,
      },
    });

    newSocket.on('connect', () => {
      console.log('Connected to chat server');
      setConnected(true);
    });

    newSocket.on('disconnect', () => {
      console.log('Disconnected from chat server');
      setConnected(false);
    });

    newSocket.on('receive_message', (newMessage: Message) => {
      setMessages((prevMessages) => [...prevMessages, newMessage]);
    });

    setSocket(newSocket);

    return () => {
      newSocket.close();
    };
  }, [user?._id]);

  useEffect(() => {
    // Scroll to bottom when new messages arrive
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (message.trim() && socket && connected) {
      const messageData = {
        from: user?._id,
        message: message.trim(),
      };

      socket.emit('send_message', messageData);
      setMessage('');
    }
  };

  return (
    <Container maxWidth="md">
      <Paper elevation={3} sx={{ height: '80vh', mt: 4, p: 2 }}>
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            height: '100%',
          }}
        >
          <Typography variant="h5" sx={{ mb: 2 }}>
            Live Chat Support
          </Typography>

          <Divider />

          <List
            sx={{
              flex: 1,
              overflow: 'auto',
              mb: 2,
            }}
          >
            {messages.map((msg) => (
              <ListItem
                key={msg._id}
                sx={{
                  flexDirection: msg.from === user?._id ? 'row-reverse' : 'row',
                }}
              >
                <ListItemAvatar>
                  <Avatar>
                    {msg.from === user?._id ? user?.firstName[0] : 'S'}
                  </Avatar>
                </ListItemAvatar>
                <ListItemText
                  primary={msg.message}
                  secondary={new Date(msg.createdAt).toLocaleTimeString()}
                  sx={{
                    '& .MuiListItemText-primary': {
                      bgcolor: msg.from === user?._id ? 'primary.light' : 'grey.200',
                      p: 2,
                      borderRadius: 2,
                      display: 'inline-block',
                    },
                  }}
                />
              </ListItem>
            ))}
            <div ref={messagesEndRef} />
          </List>

          <Divider />

          <Box
            component="form"
            onSubmit={handleSendMessage}
            sx={{
              display: 'flex',
              gap: 1,
              mt: 2,
            }}
          >
            <TextField
              fullWidth
              variant="outlined"
              placeholder="Type your message..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              disabled={!connected}
            />
            <Button
              type="submit"
              variant="contained"
              disabled={!connected || !message.trim()}
            >
              Send
            </Button>
          </Box>
        </Box>
      </Paper>
    </Container>
  );
};

export default Chat;
