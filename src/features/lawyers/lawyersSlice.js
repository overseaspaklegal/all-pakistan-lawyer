import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { supabase } from '../../lib/supabaseClient'; // <-- Adjust path to your supabase client

export const PAGE_SIZE = 10; // Change to 30 if you prefer 30 per page

// 1. Fetch Lawyers with Server-Side Filters & Pagination
export const fetchLawyers = createAsyncThunk(
  'lawyers/fetchLawyers',
  async ({ filters = {}, page = 1, pageSize = PAGE_SIZE } = {}, { rejectWithValue }) => {
    try {
      const from = (page - 1) * pageSize;
      const to = from + pageSize - 1;

      let query = supabase
        .from('lawyers')
        .select('*', { count: 'exact' })
        .order('is_gold_member', { ascending: false })
        .order('created_at', { ascending: false })
        .range(from, to);

      if (filters.city) {
        query = query.eq('city', filters.city);
      }
      if (filters.category) {
        query = query.eq('category', filters.category);
      }
      if (filters.gender) {
        query = query.eq('gender', filters.gender);
      }
      if (filters.court) {
        query = query.eq('court_type', filters.court);
      }
      if (filters.search) {
        query = query.ilike('name', `%${filters.search}%`);
      }

      const { data, count, error } = await query;

      if (error) throw error;
      return { data, count, page, pageSize };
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

const initialState = {
  list: [],
  totalCount: 0,
  page: 1,
  pageSize: PAGE_SIZE,
  loading: false,
  uploading: false,
  error: null,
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
        state.totalCount = action.payload.count || 0;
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
      });
  },
});

export const { setFilter, resetFilters, setPage } = lawyersSlice.actions;
export default lawyersSlice.reducer;