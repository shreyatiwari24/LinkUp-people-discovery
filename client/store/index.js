import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import userReducer from './slices/userSlice';
import connectionReducer from './slices/connectionSlice';
import recommendationReducer from './slices/recommendationSlice';
import notificationReducer from './slices/notificationSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    user: userReducer,
    connection: connectionReducer,
    recommendation: recommendationReducer,
    notification: notificationReducer,
  },
});
