import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { supabase } from '../../lib/supabaseClient'; // <-- Adjust path to your supabase client

export const PAGE_SIZE = 10; // Change to 30 if you prefer 30 per page

const generateAplId = async () => {
  let aplId;
  let exists = true;

  while (exists) {
    const random = Math.floor(1000 + Math.random() * 9000);
    aplId = `APL_${random}`;

    const { data, error } = await supabase
      .from('lawyers')
      .select('id')
      .eq('apl_id', aplId)
      .maybeSingle();

    if (error) throw error;

    exists = !!data;
  }

  return aplId;
};
// 1. Fetch Lawyers with Server-Side Filters & Pagination
export const fetchLawyers = createAsyncThunk(
  'lawyers/fetchLawyers',
  async (_, { getState, rejectWithValue }) => {
    try {
      const state = getState().lawyers || {};
      const filters = state.filters || {};
      const page = Number.isFinite(Number(state.page)) && Number(state.page) > 0
        ? Number(state.page)
        : 1;
      const pageSize = Number.isFinite(Number(state.pageSize)) && Number(state.pageSize) > 0
        ? Number(state.pageSize)
        : 12;

      const from = (page - 1) * pageSize;
      const to = from + pageSize - 1;

      let query = supabase
        .from('lawyers')
        .select('*', { count: 'exact' })
        .eq('is_profile_complete', true)
        .eq('status', 'active')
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

      return {
        data: data || [],
        totalCount: count || 0,
      };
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
  'lawyers/completeLawyerProfile',
  async (
    { lawyerData, imageFile, documentFiles = {} },
    { rejectWithValue }
  ) => {
    try {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError || !user) {
        throw new Error('Session expired. Please sign in again.');
      }

      const documentKeys = [
        'cnic_front',
        'cnic_back',
        'bar_license_front',
        'bar_license_back',
      ];

      const allowedTypes = [
        'image/jpeg',
        'image/png',
        'image/webp',
        'application/pdf',
      ];

      const documentPaths = {};
      const isProfileUpdate = Boolean(lawyerData.id);
      // Preserve previously uploaded documents
      if (!isProfileUpdate) {
        for (const key of documentKeys) {
          // Tumhara existing document upload code

          for (const key of documentKeys) {
            const existingPath = lawyerData[`${key}_path`];
            const file = documentFiles[key];

            if (!file && !existingPath) {
              throw new Error(`${key.replaceAll('_', ' ')} is required.`);
            }

            if (file) {
              if (!allowedTypes.includes(file.type)) {
                throw new Error('Only JPG, PNG, WebP and PDF are allowed.');
              }

              if (file.size > 5 * 1024 * 1024) {
                throw new Error('Each document must be 5MB or smaller.');
              }

              const extension = file.name.split('.').pop().toLowerCase();
              const path = `${user.id}/${key}-${Date.now()}-${Math.random().toString(36).slice(2)}.${extension}`;

              const { error } = await supabase.storage
                .from('lawyer-documents')
                .upload(path, file, {
                  upsert: false,
                  contentType: file.type,
                });

              if (error) throw new Error(`${key} upload failed: ${error.message}`);

              documentPaths[`${key}_path`] = path;
            } else {
              documentPaths[`${key}_path`] = existingPath;
            }
          }
        }
      }
      if (!lawyerData.license_number?.trim()) {
        throw new Error('License number is required.');
      }

      let avatarUrl = lawyerData.avatar_url || null;

      if (imageFile) {
        const ext = imageFile.name.split('.').pop();
        const path = `${user.id}/avatar-${Date.now()}.${ext}`;

        const { error } = await supabase.storage
          .from('lawyer-avatars')
          .upload(path, imageFile, { upsert: true });

        if (error) throw new Error(`Photo upload failed: ${error.message}`);

        const { data } = supabase.storage
          .from('lawyer-avatars')
          .getPublicUrl(path);

        avatarUrl = data.publicUrl;
      }
      const apl_id = lawyerData.apl_id || await generateAplId();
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
        total_experience_years: Number(lawyerData.total_experience_years),
        cities: lawyerData.cities,
        city: lawyerData.cities[0] || null,
        categories: lawyerData.categories,
        category: lawyerData.categories[0] || null,
        languages: lawyerData.languages,
        education: lawyerData.education,
        qualifications: lawyerData.education
          .map(ed => ed.degree.trim())
          .filter(Boolean)
          .join(', '),
        experience_history: lawyerData.experience_history,
        avatar_url: avatarUrl,

        is_profile_complete: true,
        status: 'inactive',
      };

      const { data, error } = await supabase
        .from('lawyers')
        .upsert(payload, { onConflict: 'user_id' })
        .select()
        .single();

      if (error) throw error;
      // Save document paths in lawyer_documents table

      if (!isProfileUpdate) {
        const documents = documentKeys.map(key => ({
          lawyer_id: data.id,
          document_type: key,
          file_path: documentPaths[`${key}_path`],
        }));

        const { error: documentError } = await supabase
          .from('lawyer_documents')
          .upsert(documents, {
            onConflict: 'lawyer_id,document_type',
          });

        if (documentError) throw documentError;
      }

      return data;
    } catch (error) {
      return rejectWithValue(
        error.message || 'Failed to save advocate profile.'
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