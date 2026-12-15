
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { fetchMyLawyerProfile } from '../../services/lawyerService';

export const fetchMyProfile = createAsyncThunk(
  'lawyers/fetchMyProfile',
  async (userId, { rejectWithValue }) => {
    try {
      return await fetchMyLawyerProfile(userId);
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const initialState = {
  profile: null,
  loading: false,
  error: null,
};

const lawyersSlice = createSlice({
  name: 'lawyers',
  initialState,
  reducers: {
    clearProfile: (state) => {
      state.profile = null;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchMyProfile.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchMyProfile.fulfilled, (state, action) => {
        state.loading = false;
        state.profile = action.payload;
      })
      .addCase(fetchMyProfile.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearProfile } = lawyersSlice.actions;

export default lawyersSlice.reducer;
