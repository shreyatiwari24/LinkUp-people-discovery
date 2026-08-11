import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

export const fetchRecommendations = createAsyncThunk('recommendation/fetchRecommendations', async () => {
  const res = await api.get('/recommendations');
  return res.data.data.results;
});

const initialState = {
  recommendations: [],
  loading: false,
  error: null,
};

const recommendationSlice = createSlice({
  name: 'recommendation',
  initialState,
  reducers: {
    removeRecommendation: (state, action) => {
      state.recommendations = state.recommendations.filter(r => r.user._id !== action.payload);
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchRecommendations.pending, (state) => { state.loading = true; })
      .addCase(fetchRecommendations.fulfilled, (state, action) => {
        state.loading = false;
        state.recommendations = action.payload;
      })
      .addCase(fetchRecommendations.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      });
  }
});

export const { removeRecommendation } = recommendationSlice.actions;
export default recommendationSlice.reducer;
