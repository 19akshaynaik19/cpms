import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';
import toast from 'react-hot-toast';

// Create context
const SocketContext = createContext();

// Socket provider component
export const SocketProvider = ({ children }) => {
  const { token, isAuthenticated, user } = useAuth();
  const [socket, setSocket] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const reconnectAttempts = useRef(0);
  const maxReconnectAttempts = 5;

  useEffect(() => {
    if (isAuthenticated && token && user) {
      // Initialize socket connection
      const newSocket = io(process.env.REACT_APP_SERVER_URL || 'http://localhost:5000', {
        auth: {
          token: token,
        },
        transports: ['websocket', 'polling'],
        timeout: 20000,
        reconnection: true,
        reconnectionAttempts: maxReconnectAttempts,
        reconnectionDelay: 1000,
      });

      // Connection event handlers
      newSocket.on('connect', () => {
        console.log('Socket connected:', newSocket.id);
        setIsConnected(true);
        reconnectAttempts.current = 0;
        
        // Subscribe to user-specific notifications
        newSocket.emit('subscribe_notifications');
        
        // Subscribe to role-specific updates
        if (user.role === 'student') {
          newSocket.emit('subscribe_drive_updates');
        }
      });

      newSocket.on('disconnect', (reason) => {
        console.log('Socket disconnected:', reason);
        setIsConnected(false);
        
        if (reason === 'io server disconnect') {
          // Server initiated disconnect, try to reconnect
          newSocket.connect();
        }
      });

      newSocket.on('connect_error', (error) => {
        console.error('Socket connection error:', error);
        setIsConnected(false);
        
        reconnectAttempts.current += 1;
        if (reconnectAttempts.current >= maxReconnectAttempts) {
          console.error('Max reconnection attempts reached');
          toast.error('Connection lost. Please refresh the page.');
        }
      });

      // Real-time event handlers
      newSocket.on('notification', (notification) => {
        // Show toast notification
        const toastType = notification.type === 'error' ? 'error' : 
                         notification.type === 'success' ? 'success' : 
                         notification.type === 'warning' ? 'warning' : 'info';
        
        toast[toastType](notification.message, {
          duration: 5000,
          position: 'top-right',
        });
      });

      newSocket.on('job_alert', (data) => {
        toast.success(`New job alert: ${data.jobTitle} at ${data.companyName}`, {
          duration: 6000,
          action: {
            label: 'View',
            onClick: () => window.open(`/jobs/${data.jobId}`, '_blank'),
          },
        });
      });

      newSocket.on('application_update', (data) => {
        const statusMessages = {
          shortlisted: `You've been shortlisted for ${data.jobTitle}!`,
          'interview-scheduled': `Interview scheduled for ${data.jobTitle}`,
          interviewed: `Interview completed for ${data.jobTitle}`,
          selected: `Congratulations! You've been selected for ${data.jobTitle}!`,
          rejected: `Application for ${data.jobTitle} was not successful`,
        };
        
        const message = statusMessages[data.status] || `Application status updated for ${data.jobTitle}`;
        const toastType = data.status === 'selected' ? 'success' : 
                         data.status === 'rejected' ? 'error' : 'info';
        
        toast[toastType](message, { duration: 6000 });
      });

      newSocket.on('interview_scheduled', (data) => {
        toast.success(`Interview scheduled for ${data.jobTitle} on ${data.interviewDate}`, {
          duration: 8000,
        });
      });

      newSocket.on('new_application', (data) => {
        if (user.role === 'company') {
          toast.info(`New application received for ${data.jobTitle}`, {
            duration: 5000,
          });
        }
      });

      newSocket.on('admin_announcement', (data) => {
        toast.info(`Admin: ${data.message}`, {
          duration: 8000,
        });
      });

      // Chat events
      newSocket.on('new_message', (data) => {
        // Handle new chat messages
        // This would typically update a chat store or trigger a callback
      });

      newSocket.on('user_typing', (data) => {
        // Handle typing indicators
      });

      newSocket.on('user_stopped_typing', (data) => {
        // Handle stop typing indicators
      });

      // Online users events
      newSocket.on('user_online', (userData) => {
        setOnlineUsers(prev => {
          const filtered = prev.filter(u => u.userId !== userData.userId);
          return [...filtered, userData];
        });
      });

      newSocket.on('user_offline', (userData) => {
        setOnlineUsers(prev => prev.filter(u => u.userId !== userData.userId));
      });

      // Job and drive updates
      newSocket.on('job_update', (data) => {
        // Handle job updates
        if (data.type === 'status_change') {
          toast.info(`Job "${data.jobTitle}" status updated to ${data.status}`);
        }
      });

      newSocket.on('drive_update', (data) => {
        toast.info(`Placement drive update: ${data.message}`, {
          duration: 6000,
        });
      });

      setSocket(newSocket);

      // Cleanup on unmount or auth change
      return () => {
        newSocket.close();
        setSocket(null);
        setIsConnected(false);
        setOnlineUsers([]);
      };
    } else {
      // Clean up socket if not authenticated
      if (socket) {
        socket.close();
        setSocket(null);
        setIsConnected(false);
        setOnlineUsers([]);
      }
    }
  }, [isAuthenticated, token, user]);

  // Socket utility functions
  const emit = (event, data) => {
    if (socket && isConnected) {
      socket.emit(event, data);
    } else {
      console.warn('Socket not connected. Cannot emit event:', event);
    }
  };

  const joinChat = (chatId) => {
    emit('join_chat', { chatId });
  };

  const leaveChat = (chatId) => {
    emit('leave_chat', { chatId });
  };

  const sendMessage = (chatId, content, type = 'text', replyTo = null) => {
    emit('send_message', { chatId, content, type, replyTo });
  };

  const startTyping = (chatId) => {
    emit('typing_start', { chatId });
  };

  const stopTyping = (chatId) => {
    emit('typing_stop', { chatId });
  };

  const markMessagesRead = (chatId, messageIds) => {
    emit('mark_messages_read', { chatId, messageIds });
  };

  const subscribeToJobUpdates = (jobIds) => {
    emit('subscribe_job_updates', { jobIds });
  };

  const adminBroadcast = (message, targetRole = null, targetUsers = null) => {
    if (user?.role === 'admin') {
      emit('admin_broadcast', { message, targetRole, targetUsers });
    }
  };

  const value = {
    // State
    socket,
    isConnected,
    onlineUsers,
    
    // Utility functions
    emit,
    joinChat,
    leaveChat,
    sendMessage,
    startTyping,
    stopTyping,
    markMessagesRead,
    subscribeToJobUpdates,
    adminBroadcast,
  };

  return (
    <SocketContext.Provider value={value}>
      {children}
    </SocketContext.Provider>
  );
};

// Custom hook to use socket context
export const useSocket = () => {
  const context = useContext(SocketContext);
  
  if (!context) {
    throw new Error('useSocket must be used within a SocketProvider');
  }
  
  return context;
};

export default SocketContext;