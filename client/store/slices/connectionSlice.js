import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

export const fetchConnections = createAsyncThunk('connection/fetchConnections', async () => {
  const res = await api.get('/connections');
  return res.data.data.results;
});

export const fetchRequests = createAsyncThunk('connection/fetchRequests', async () => {
  const res = await api.get('/connections/requests');
  return res.data.data.results;
});

export const fetchSentRequests = createAsyncThunk('connection/fetchSentRequests', async () => {
  const res = await api.get('/connections/sent');
  return res.data.data.results;
});

const initialState = {
  connections: [],
  receivedRequests: [],
  sentRequests: [],
  loading: false,
  error: null,
};

const connectionSlice = createSlice({
  name: 'connection',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchConnections.pending, (state) => { state.loading = true; })
      .addCase(fetchConnections.fulfilled, (state, action) => {
        state.loading = false;
        state.connections = action.payload;
      })
      .addCase(fetchConnections.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      })
      .addCase(fetchRequests.pending, (state) => { state.loading = true; })
      .addCase(fetchRequests.fulfilled, (state, action) => {
        state.loading = false;
        state.receivedRequests = action.payload;
      })
      .addCase(fetchRequests.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      })
      .addCase(fetchSentRequests.pending, (state) => { state.loading = true; })
      .addCase(fetchSentRequests.fulfilled, (state, action) => {
        state.loading = false;
        state.sentRequests = action.payload;
      });
  }
});

export default connectionSlice.reducer;
