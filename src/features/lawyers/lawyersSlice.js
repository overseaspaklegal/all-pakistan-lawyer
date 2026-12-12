import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import {
  getCurrentLawyerUser,
  generateAplId,
  uploadLawyerPhoto,
  uploadLawyerDocuments,
  saveLawyerProfile,
  saveLawyerDocuments,
  fetchLawyersService
} from "../../services/lawyerService";
export const PAGE_SIZE = 10; // Change to 30 if you prefer 30 per page


// 1. Fetch Lawyers with Server-Side Filters & Pagination
export const fetchLawyers = createAsyncThunk(
  "lawyers/fetchLawyers",
  async (_, { getState, rejectWithValue }) => {
    try {
      const state = getState().lawyers || {};

      const filters = state.filters || {};
      const page = state.page || 1;
      const pageSize = state.pageSize || 12;

      return await fetchLawyersService({
        filters,
        page,
        pageSize,
      });
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// 2. Upload Lawyer Image into <user.id>/ folder (Authenticated Only)
export const uploadLawyerImage = createAsyncThunk(
  'lawyers/uploadLawyerImage',
  async (file, { rejectWithValue }) => {
    try {
      if (!file) throw new Error('No file provided');

      // Validate client-side size (max 2MB) & type
      if (file.size > 2 * 1024 * 1024) {
        throw new Error('Image must be smaller than 2MB');
      }
      if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
        throw new Error('Only JPG, PNG, or WebP images are allowed');
      }

      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        throw new Error('You must be logged in to upload a profile photo.');
      }

      const fileExt = file.name.split('.').pop();
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;
      const filePath = `${user.id}/${fileName}`; // Matches storage RLS policy

      const { error: uploadError } = await supabase.storage
        .from('lawyer-avatars')
        .upload(filePath, file, {
          cacheControl: '3600',
          upsert: false,
        });

      if (uploadError) throw uploadError;

      const { data: publicUrlData } = supabase.storage
        .from('lawyer-avatars')
        .getPublicUrl(filePath);

      return publicUrlData.publicUrl;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// 3. Add a New Lawyer Profile (After Signup Only)
export const addLawyer = createAsyncThunk(
  'lawyers/addLawyer',
  async ({ lawyerData, imageFile }, { dispatch, rejectWithValue }) => {
    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        throw new Error('Please sign up or log in before creating a lawyer profile.');
      }

      let avatar_url = lawyerData.avatar_url || null;

      if (imageFile) {
        const uploadAction = await dispatch(uploadLawyerImage(imageFile));
        if (uploadLawyerImage.rejected.match(uploadAction)) {
          throw new Error(uploadAction.payload);
        }
        avatar_url = uploadAction.payload;
      }

      const payload = {
        name: lawyerData.name.trim(),
        court_type: lawyerData.court_type,
        category: lawyerData.category,
        city: lawyerData.city,
        gender: lawyerData.gender,
        whatsapp_number: lawyerData.whatsapp_number?.trim() || null,
        avatar_url,
        user_id: user.id,
        is_gold_member: false, // Only admins can grant Gold status
        is_trusted: false,     // Only admins can grant Trust verification
      };

      const { data, error } = await supabase
        .from('lawyers')
        .insert([payload])
        .select()
        .single();

      if (error) {
        if (error.code === '23505') {
          throw new Error('You have already created a lawyer profile for this account.');
        }
        throw error;
      }

      return data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);


export const completeLawyerProfile = createAsyncThunk(
  "lawyers/completeLawyerProfile",
  async (
    { lawyerData, imageFile, documentFiles = {} },
    { rejectWithValue }
  ) => {
    try {
      const user = await getCurrentLawyerUser();

      const isProfileUpdate = Boolean(lawyerData.id);

      // Upload documents
      const documentPaths = await uploadLawyerDocuments({
        documentFiles,
        lawyerData,
        userId: user.id,
        isProfileUpdate,
      });

      // Upload profile photo
      let avatarUrl = lawyerData.avatar_url || null;

      if (imageFile) {
        avatarUrl = await uploadLawyerPhoto(imageFile, user.id);
      }

      // Generate APL ID
      const apl_id =
        lawyerData.apl_id || (await generateAplId());

      // Prepare profile payload
      const payload = {
        user_id: user.id,
        apl_id,

        name: lawyerData.name.trim(),
        whatsapp_number: lawyerData.whatsapp_number.trim(),
        bio: lawyerData.bio.trim(),
        gender: lawyerData.gender,
        court_type: lawyerData.court_type,

        bar_council: lawyerData.bar_council.trim(),
        license_number: lawyerData.license_number.trim(),
        chamber_address: lawyerData.chamber_address.trim(),

        practicing_since: Number(lawyerData.practicing_since),
        total_experience_years: Number(
          lawyerData.total_experience_years
        ),

        cities: lawyerData.cities,
        city: lawyerData.cities[0] || null,

        categories: lawyerData.categories,
        category: lawyerData.categories[0] || null,

        languages: lawyerData.languages,
        education: lawyerData.education,

        qualifications: lawyerData.education
          .map((ed) => ed.degree.trim())
          .filter(Boolean)
          .join(", "),

        experience_history: lawyerData.experience_history,

        avatar_url: avatarUrl,

        is_profile_complete: true,
        status: "inactive",
      };

      // Save lawyer profile
      const data = await saveLawyerProfile(payload);

      // Save document records
      await saveLawyerDocuments({
        lawyerId: data.id,
        documentPaths,
      });

      return data;
    } catch (error) {
      return rejectWithValue(
        error.message || "Failed to save advocate profile."
      );
    }
  }
);




const initialState = {
  list: [],
  totalCount: 0,
  loading: false,
  error: null,
  page: 1,
  pageSize: 12,
  filters: {
    city: '',
    category: '',
    gender: '',
    court: '',
    search: '',
  },
};



const lawyersSlice = createSlice({
  name: 'lawyers',
  initialState,
  reducers: {
    setFilter: (state, action) => {
      const { key, value } = action.payload;
      state.filters[key] = value;
      state.page = 1; // Always return to page 1 when filters change
    },
    resetFilters: (state) => {
      state.filters = initialState.filters;
      state.page = 1;
    },
    setPage: (state, action) => {
      state.page = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch Lawyers
      .addCase(fetchLawyers.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchLawyers.fulfilled, (state, action) => {
        state.loading = false;
        state.list = action.payload.data || [];
        state.totalCount = action.payload.totalCount || 0;
        state.page = action.payload.page;
        state.pageSize = action.payload.pageSize;
      })
      .addCase(fetchLawyers.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Upload Image
      .addCase(uploadLawyerImage.pending, (state) => {
        state.uploading = true;
      })
      .addCase(uploadLawyerImage.fulfilled, (state) => {
        state.uploading = false;
      })
      .addCase(uploadLawyerImage.rejected, (state, action) => {
        state.uploading = false;
        state.error = action.payload;
      })
      // Add Lawyer
      .addCase(addLawyer.fulfilled, (state, action) => {
        state.list.unshift(action.payload);
        state.totalCount += 1;
      })
      .addCase(completeLawyerProfile.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(completeLawyerProfile.fulfilled, (state) => {
        state.loading = false;
        state.error = null;
      })
      .addCase(completeLawyerProfile.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Could not publish profile.';
      })
  },
});

export const { setFilter, resetFilters, setPage } = lawyersSlice.actions;
export default lawyersSlice.reducer;