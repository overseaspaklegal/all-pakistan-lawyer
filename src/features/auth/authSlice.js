
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { supabase } from "../../lib/supabaseClient";

// Helper: Get lawyer profile completion status
const getLawyerProfileStatus = async (userId) => {
  const { data, error } = await supabase
    .from("lawyers")
    .select("id, is_profile_complete")
    .eq("user_id", userId)
    .maybeSingle();

  if (error) throw error;

  return Boolean(data?.is_profile_complete);
};

// 1. Sign Up
export const signUpLawyer = createAsyncThunk(
  "auth/signUpLawyer",
  async (
    { fullName, email, whatsappNumber, password },
    { rejectWithValue }
  ) => {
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
        hasLawyerProfile: false,
        needsEmailConfirmation: Boolean(data.user && !data.session),
      };
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// 2. Sign In

export const signInLawyer = createAsyncThunk(
  "auth/signInLawyer",
  async ({ email, password }, { rejectWithValue }) => {
    try {
      console.log("THUNK STARTED");

      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });


      if (error) throw error;

      const hasLawyerProfile = await getLawyerProfileStatus(data.user.id);

      return {
        user: data.user,
        session: data.session,
        hasLawyerProfile,
      };
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);


// 3. Restore Session on App Load
export const fetchCurrentSession = createAsyncThunk(
  "auth/fetchCurrentSession",
  async (_, { rejectWithValue }) => {
    try {
      const {
        data: { session },
        error,
      } = await supabase.auth.getSession();

      if (error) throw error;

      if (!session?.user) {
        return {
          user: null,
          session: null,
          hasLawyerProfile: false,
        };
      }

      const hasLawyerProfile = await getLawyerProfileStatus(
        session.user.id
      );

      return {
        user: session.user,
        session,
        hasLawyerProfile,
      };
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// 4. Sign Out
export const signOutUser = createAsyncThunk(
  "auth/signOutUser",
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

// Initial State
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
  name: "auth",
  initialState,

  reducers: {
    clearAuthError: (state) => {
      state.error = null;
    },

    setHasLawyerProfile: (state, action) => {
      state.hasLawyerProfile = action.payload;
    },

    // Sync Supabase authentication events with Redux
    setAuthSession: (state, action) => {
      const session = action.payload;
      const newUserId = session?.user?.id;
      const currentUserId = state.user?.id;

      if (newUserId !== currentUserId) {
        state.hasLawyerProfile = false;
      }

      state.user = session?.user ?? null;
      state.session = session ?? null;
      state.initializing = false;

      if (!session) {
        state.hasLawyerProfile = false;
        state.needsEmailConfirmation = false;
      }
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
        state.initializing = false;
        state.user = action.payload.user;
        state.session = action.payload.session;
        state.hasLawyerProfile = action.payload.hasLawyerProfile;
        state.needsEmailConfirmation =
          action.payload.needsEmailConfirmation;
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
        state.initializing = false;
        state.user = action.payload.user;
        state.session = action.payload.session;
        state.hasLawyerProfile = action.payload.hasLawyerProfile;
        state.needsEmailConfirmation = false;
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
      .addCase(fetchCurrentSession.rejected, (state, action) => {
        state.initializing = false;
        state.error = action.payload;
      })

      // Sign Out
      .addCase(signOutUser.fulfilled, (state) => {
        state.user = null;
        state.session = null;
        state.hasLawyerProfile = false;
        state.needsEmailConfirmation = false;
        state.error = null;
      })
      .addCase(signOutUser.rejected, (state, action) => {
        state.error = action.payload;
      });
  },
});

export const {
  clearAuthError,
  setHasLawyerProfile,
  setAuthSession,
} = authSlice.actions;

export default authSlice.reducer;
