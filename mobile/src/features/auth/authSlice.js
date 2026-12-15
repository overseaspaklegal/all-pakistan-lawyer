
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { supabase } from '../../lib/supabaseClient';

// Fetch lawyer profile and check account status
const getLawyerAccess = async (userId) => {
  const { data, error } = await supabase
    .from('lawyers')
    .select('id, status, is_profile_complete')
    .eq('user_id', userId)
    .maybeSingle();

  if (error) throw error;

  if (!data) {
    throw new Error('Lawyer profile not found.');
  }

  if (data.status === 'dropped') {
    await supabase.auth.signOut();
    throw new Error('Your account access has been revoked.');
  }

  return data;
};

// Login
export const signInLawyer = createAsyncThunk(
  'auth/signInLawyer',
  async ({ email, password }, { rejectWithValue }) => {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) throw error;

      const lawyer = await getLawyerAccess(data.user.id);

      return {
        user: data.user,
        session: data.session,
        lawyer,
      };
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// Restore existing session
export const fetchCurrentSession = createAsyncThunk(
  'auth/fetchCurrentSession',
  async (_, { rejectWithValue }) => {
    try {
      const { data, error } = await supabase.auth.getSession();

      if (error) throw error;

      if (!data.session) {
        return {
          user: null,
          session: null,
          lawyer: null,
        };
      }

      const lawyer = await getLawyerAccess(data.session.user.id);

      return {
        user: data.session.user,
        session: data.session,
        lawyer,
      };
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// Logout
export const signOutUser = createAsyncThunk(
  'auth/signOutUser',
  async (_, { rejectWithValue }) => {
    try {
      const { error } = await supabase.auth.signOut();

      if (error) throw error;

      return true;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const initialState = {
  user: null,
  session: null,
  lawyer: null,
  loading: false,
  initializing: true,
  error: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,

  reducers: {
    clearAuthError: (state) => {
      state.error = null;
    },
  },

  extraReducers: (builder) => {
    builder

      // Login
      .addCase(signInLawyer.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(signInLawyer.fulfilled, (state, action) => {
        state.loading = false;
        state.initializing = false;
        state.user = action.payload.user;
        state.session = action.payload.session;
        state.lawyer = action.payload.lawyer;
      })
      .addCase(signInLawyer.rejected, (state, action) => {
        state.loading = false;
        state.initializing = false;
        state.error = action.payload;
        state.user = null;
        state.session = null;
        state.lawyer = null;
      })

      // Restore Session
      .addCase(fetchCurrentSession.fulfilled, (state, action) => {
        state.initializing = false;
        state.user = action.payload.user;
        state.session = action.payload.session;
        state.lawyer = action.payload.lawyer;
      })
      .addCase(fetchCurrentSession.rejected, (state, action) => {
        state.initializing = false;
        state.user = null;
        state.session = null;
        state.lawyer = null;
        state.error = action.payload;
      })

      // Logout
      .addCase(signOutUser.fulfilled, (state) => {
        state.user = null;
        state.session = null;
        state.lawyer = null;
        state.error = null;
      })
      .addCase(signOutUser.rejected, (state, action) => {
        state.error = action.payload;
      });
  },
});

export const { clearAuthError } = authSlice.actions;

export default authSlice.reducer;
