import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { supabase } from '../../lib/supabaseClient'; // <-- Adjust path to your supabase client

// 1. Sign Up with Email & Password (No OAuth)
export const signUpLawyer = createAsyncThunk(
  'auth/signUpLawyer',
  async ({ fullName, email, whatsappNumber, password }, { rejectWithValue }) => {
    try {
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            full_name: fullName.trim(),
            whatsapp_number: whatsappNumber.trim(),
          },
        },
      });

      if (error) throw error;

      return {
        user: data.user,
        session: data.session,
      };
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// 2. Sign In with Email & Password
export const signInLawyer = createAsyncThunk(
  'auth/signInLawyer',
  async ({ email, password }, { rejectWithValue }) => {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) throw error;

      const { data: lawyerProfile } = await supabase
        .from('lawyers')
        .select('id, is_profile_complete')
        .eq('user_id', data.user.id) // <-- Must be data.user.id (not user.id)
        .maybeSingle();

      return {
        user: data.user,
        session: data.session,
        hasLawyerProfile: Boolean(lawyerProfile?.is_profile_complete),
      };
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// 3. Restore Session on App Load
export const fetchCurrentSession = createAsyncThunk(
  'auth/fetchCurrentSession',
  async (_, { rejectWithValue }) => {
    try {
      const {
        data: { session },
        error,
      } = await supabase.auth.getSession();

      if (error) throw error;
      if (!session?.user) {
        return { user: null, session: null, hasLawyerProfile: false };
      }
// Replace the lawyerProfile lookup in BOTH signInLawyer and fetchCurrentSession with:
// Replace the lawyerProfile lookup in BOTH signInLawyer and fetchCurrentSession with:
const { data: lawyerProfile } = await supabase
  .from('lawyers')
  .select('id, is_profile_complete')
  .eq('user_id', session.user.id) // use data.user.id in signInLawyer, session.user.id in fetchCurrentSession
  .maybeSingle();

// Return:
hasLawyerProfile: Boolean(lawyerProfile?.is_profile_complete)



      return {
        user: session.user,
        session,
        hasLawyerProfile: Boolean(lawyerProfile),
      };
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// 4. Sign Out
export const signOutUser = createAsyncThunk('auth/signOutUser', async () => {
  await supabase.auth.signOut();
});

const initialState = {
  user: null,
  session: null,
  hasLawyerProfile: false,
  needsEmailConfirmation: false,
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
    setHasLawyerProfile: (state, action) => {
      state.hasLawyerProfile = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      // Sign Up
      .addCase(signUpLawyer.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.needsEmailConfirmation = false;
      })
      .addCase(signUpLawyer.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
        state.session = action.payload.session;
        state.needsEmailConfirmation = action.payload.needsEmailConfirmation;
      })
      .addCase(signUpLawyer.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Sign In
      .addCase(signInLawyer.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(signInLawyer.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
        state.session = action.payload.session;
        state.hasLawyerProfile = action.payload.hasLawyerProfile;
      })
      .addCase(signInLawyer.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Restore Session
      .addCase(fetchCurrentSession.fulfilled, (state, action) => {
        state.initializing = false;
        state.user = action.payload.user;
        state.session = action.payload.session;
        state.hasLawyerProfile = action.payload.hasLawyerProfile;
      })
      .addCase(fetchCurrentSession.rejected, (state) => {
        state.initializing = false;
      })
      // Sign Out
      .addCase(signOutUser.fulfilled, (state) => {
        state.user = null;
        state.session = null;
        state.hasLawyerProfile = false;
        state.needsEmailConfirmation = false;
      });
  },
});

export const { clearAuthError, setHasLawyerProfile } = authSlice.actions;
export default authSlice.reducer;