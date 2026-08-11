import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  profileUser: null,
  onlineUsers: [],
  loading: false,
  error: null,
};

const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    setUserLoading: (state) => {
      state.loading = true;
      state.error = null;
    },
    setProfileUser: (state, action) => {
      state.profileUser = action.payload;
      state.loading = false;
      state.error = null;
    },
    setUserError: (state, action) => {
      state.error = action.payload;
      state.loading = false;
    },
    clearProfileUser: (state) => {
      state.profileUser = null;
    },
    setOnlineUsers: (state, action) => {
      state.onlineUsers = action.payload;
    },
    userOnline: (state, action) => {
      if (!state.onlineUsers.includes(action.payload)) {
        state.onlineUsers.push(action.payload);
      }
    },
    userOffline: (state, action) => {
      state.onlineUsers = state.onlineUsers.filter(id => id !== action.payload);
    }
  }
});

export const { 
  setUserLoading, 
  setProfileUser, 
  setUserError, 
  clearProfileUser,
  setOnlineUsers,
  userOnline,
  userOffline
} = userSlice.actions;
export default userSlice.reducer;
