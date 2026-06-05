import { useState, useEffect, useRef } from 'react';
import {
  Box,
  TextField,
  Button,
  Paper,
  Typography,
  CircularProgress,
  Alert,
  Container,
  Stack,
  Chip,
} from '@mui/material';
import SendIcon from '@mui/icons-material/Send';
import { supabase } from '../lib/supabaseClient';

export default function ChatApp() {
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [userId, setUserId] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [typingUsers, setTypingUsers] = useState(new Set());
  const [isConnected, setIsConnected] = useState(false);
  const messagesEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  useEffect(() => {
    // Generate or get username
    const storedUsername = localStorage.getItem('username');
    if (storedUsername) {
      setUserId(storedUsername);
    } else {
      const newUsername = `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      localStorage.setItem('username', newUsername);
      setUserId(newUsername);
    }
  }, []);

  useEffect(() => {
    if (!userId) return;

    // Fetch initial messages
    fetchMessages();

    // Subscribe to real-time messages
    const messageChannel = supabase
      .channel(`messages-${Date.now()}`, {
        config: {
          broadcast: { self: true },
        },
      })
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
        },
        (payload) => {
          setMessages((prev) => {
            const exists = prev.some((msg) => msg.id === payload.new.id);
            return exists ? prev : [...prev, payload.new];
          });
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'messages',
        },
        (payload) => {
          setMessages((prev) =>
            prev.map((msg) => (msg.id === payload.new.id ? payload.new : msg))
          );
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'DELETE',
          schema: 'public',
          table: 'messages',
        },
        (payload) => {
          setMessages((prev) => prev.filter((msg) => msg.id !== payload.old.id));
        }
      )
      .subscribe((status) => {
        setIsConnected(status === 'SUBSCRIBED');
        if (status === 'CHANNEL_ERROR') {
          setError('Real-time connection error. Trying to reconnect...');
        }
      });

    // Subscribe to typing status
    const typingChannel = supabase
      .channel('typing', {
        config: {
          broadcast: { self: false },
        },
      })
      .on('broadcast', { event: 'typing' }, (payload) => {
        if (payload.payload.user !== userId) {
          setTypingUsers((prev) => new Set([...prev, payload.payload.user]));
          
          // Clear typing indicator after 3 seconds
          setTimeout(() => {
            setTypingUsers((prev) => {
              const newSet = new Set(prev);
              newSet.delete(payload.payload.user);
              return newSet;
            });
          }, 3000);
        }
      })
      .subscribe();

    return () => {
      messageChannel.unsubscribe();
      typingChannel.unsubscribe();
    };
  }, [userId]);

  useEffect(() => {
    // Check if table exists on mount
    const checkTableExists = async () => {
      const { error } = await supabase.from('messages').select('id').limit(1);
      if (error?.message?.includes('schema cache') || error?.message?.includes('does not exist')) {
        setError('❌ Supabase table not created. Follow the setup guide in SUPABASE_SETUP.md');
      }
    };
    checkTableExists();
  }, []);

  const fetchMessages = async () => {
    try {
      const { data, error } = await supabase
        .from('messages')
        .select('*')
        .order('created_at', { ascending: true });

      if (error) {
        if (error.message?.includes('does not exist')) {
          setError('❌ Supabase table not created. Follow the setup guide in SUPABASE_SETUP.md');
        } else {
          setError(error.message);
        }
        return;
      }
      setMessages(data || []);
    } catch (err) {
      setError('Failed to fetch messages');
    }
  };

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    setLoading(true);
    setError('');

    try {
      const { error } = await supabase.from('messages').insert([
        {
          username: userId,
          content: inputValue.trim(),
          created_at: new Date().toISOString(),
        },
      ]);

      if (error) {
        setError(error.message);
      } else {
        setInputValue('');
        setIsTyping(false);
      }
    } catch (err) {
      setError('Failed to send message');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    setInputValue(e.target.value);
    
    // Broadcast typing indicator
    if (!isTyping) {
      setIsTyping(true);
      supabase.channel('typing').send({
        type: 'broadcast',
        event: 'typing',
        payload: { user: userId },
      });
    }

    // Clear previous timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    // Stop typing after 1 second of inactivity
    typingTimeoutRef.current = setTimeout(() => {
      setIsTyping(false);
    }, 1000);
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const getTypingText = () => {
    const typingArray = Array.from(typingUsers);
    if (typingArray.length === 0) return '';
    if (typingArray.length === 1) return `${typingArray[0]} is typing...`;
    return `${typingArray.slice(0, -1).join(', ')} and ${typingArray[typingArray.length - 1]} are typing...`;
  };

  return (
    <Container maxWidth="sm" sx={{ height: '100vh', display: 'flex', flexDirection: 'column', py: 2 }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="h5" sx={{ fontWeight: 'bold' }}>
          💬 Chat App
        </Typography>
        <Chip
          label={isConnected ? '🟢 Connected' : '🔴 Disconnected'}
          size="small"
          variant="outlined"
          color={isConnected ? 'success' : 'error'}
        />
      </Box>

      {/* Error Alert */}
      {error && (
        <Alert severity="error" onClose={() => setError('')} sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {/* Messages Container */}
      <Paper
        sx={{
          flex: 1,
          overflowY: 'auto',
          p: 2,
          mb: 2,
          backgroundColor: '#f5f5f5',
          display: 'flex',
          flexDirection: 'column',
          gap: 1.5,
        }}
      >
        {messages.length === 0 ? (
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              height: '100%',
              color: '#999',
            }}
          >
            <Typography variant="body2">No messages yet. Start chatting!</Typography>
          </Box>
        ) : (
          messages.map((msg) => (
            <Box
              key={`${msg.id}-${msg.created_at}`}
              sx={{
                display: 'flex',
                justifyContent: msg.username === userId ? 'flex-end' : 'flex-start',
              }}
            >
              <Paper
                sx={{
                  p: 1.5,
                  maxWidth: '70%',
                  backgroundColor: msg.username === userId ? '#1976d2' : '#e0e0e0',
                  color: msg.username === userId ? '#fff' : '#000',
                  borderRadius: 2,
                }}
              >
                <Typography variant="body2">{msg.content}</Typography>
                <Typography
                  variant="caption"
                  sx={{ opacity: 0.7, display: 'block', mt: 0.5 }}
                >
                  {new Date(msg.created_at).toLocaleTimeString()}
                </Typography>
              </Paper>
            </Box>
          ))
        )}

        {/* Typing Indicator */}
        {getTypingText() && (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 1 }}>
            <Typography variant="caption" sx={{ color: '#999' }}>
              {getTypingText()}
            </Typography>
            <Box sx={{ display: 'flex', gap: 0.5 }}>
              <Box
                sx={{
                  width: 6,
                  height: 6,
                  borderRadius: '50%',
                  backgroundColor: '#999',
                  animation: 'bounce 1.4s infinite',
                  '@keyframes bounce': {
                    '0%, 80%, 100%': { transform: 'scale(1)', opacity: 0.5 },
                    '40%': { transform: 'scale(1.2)', opacity: 1 },
                  },
                }}
              />
              <Box
                sx={{
                  width: 6,
                  height: 6,
                  borderRadius: '50%',
                  backgroundColor: '#999',
                  animation: 'bounce 1.4s infinite 0.2s',
                  '@keyframes bounce': {
                    '0%, 80%, 100%': { transform: 'scale(1)', opacity: 0.5 },
                    '40%': { transform: 'scale(1.2)', opacity: 1 },
                  },
                }}
              />
              <Box
                sx={{
                  width: 6,
                  height: 6,
                  borderRadius: '50%',
                  backgroundColor: '#999',
                  animation: 'bounce 1.4s infinite 0.4s',
                  '@keyframes bounce': {
                    '0%, 80%, 100%': { transform: 'scale(1)', opacity: 0.5 },
                    '40%': { transform: 'scale(1.2)', opacity: 1 },
                  },
                }}
              />
            </Box>
          </Box>
        )}
        <div ref={messagesEndRef} />
      </Paper>

      {/* Input Form */}
      <Stack component="form" onSubmit={sendMessage} direction="row" spacing={1}>
        <TextField
          fullWidth
          placeholder="Type a message..."
          value={inputValue}
          onChange={handleInputChange}
          disabled={loading || !isConnected}
          size="small"
          variant="outlined"
        />
        <Button
          type="submit"
          variant="contained"
          endIcon={loading ? <CircularProgress size={20} /> : <SendIcon />}
          disabled={loading || !inputValue.trim() || !isConnected}
          sx={{ px: 2 }}
        >
          Send
        </Button>
      </Stack>
    </Container>
  );
}
