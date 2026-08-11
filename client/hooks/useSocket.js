'use client';
import { useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import { useSelector, useDispatch } from 'react-redux';
import { fetchNotifications } from '../store/slices/notificationSlice';
import { setOnlineUsers, userOnline, userOffline } from '../store/slices/userSlice';

export const useSocket = () => {
  const { isAuthenticated, token } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const socketRef = useRef(null);

  useEffect(() => {
    if (isAuthenticated && token) {
      // Initialize socket connection
      socketRef.current = io('http://localhost:5000', {
        auth: { token }
      });

      socketRef.current.on('connect', () => {
        console.log('Connected to socket server');
      });

      socketRef.current.on('new-notification', (data) => {
        // Here we could update the Redux store by either adding the single notification
        // or re-fetching the notifications list. For simplicity, we just re-fetch.
        dispatch(fetchNotifications());
        
        // Optional: show a toast notification here
      });

      socketRef.current.on('online-users', (users) => {
        dispatch(setOnlineUsers(users));
      });

      socketRef.current.on('user-online', (userId) => {
        dispatch(userOnline(userId));
      });

      socketRef.current.on('user-offline', (userId) => {
        dispatch(userOffline(userId));
      });

      return () => {
        if (socketRef.current) {
          socketRef.current.disconnect();
        }
      };
    }
  }, [isAuthenticated, token, dispatch]);

  return socketRef.current;
};
