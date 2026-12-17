import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import {
    fetchLawyerLeads,
    fetchLeftoverLeads,
    fetchMyLeads,
    claimLawyerLead,
} from "../../services/leedsServices";

export const fetchLeads = createAsyncThunk(
    "leads/fetchLeads",
    async (userId, { rejectWithValue }) => {
        try {
            return await fetchLawyerLeads(userId);
        } catch (error) {
            return rejectWithValue(error.message);
        }
    }
);

export const claimLead = createAsyncThunk(
    "leads/claimLead",
    async (clientId, { rejectWithValue }) => {
        try {
            return await claimLawyerLead(clientId);
        } catch (error) {
            return rejectWithValue(error.message);
        }
    }
);

export const fetchLeftover = createAsyncThunk(
    "leads/fetchLeftover",
    async (_, { rejectWithValue }) => {
        try {
            return await fetchLeftoverLeads();
        } catch (error) {
            return rejectWithValue(error.message);
        }
    }
);

export const fetchMy = createAsyncThunk(
    "leads/fetchMy",
    async (_, { rejectWithValue }) => {
        try {
            return await fetchMyLeads();
        } catch (error) {
            return rejectWithValue(error.message);
        }
    }
);
const initialState = {
    leads: [],
    leftoverLeads: [],
    myLeads: [],
    loading: false,
    error: null,
};

const leadsSlice = createSlice({
    name: "leads",
    initialState,
    reducers: {
        clearLeads: (state) => {
            state.leads = [];
            state.error = null;
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchLeads.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchLeads.fulfilled, (state, action) => {
                state.loading = false;
                state.leads = action.payload;
            })
            .addCase(fetchLeads.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload || "Failed to fetch leads";
            })
            .addCase(claimLead.fulfilled, (state, action) => {
                const claimedLead = action.payload;

                state.leads = state.leads.map((item) =>
                    item.client_id === claimedLead.client_id
                        ? {
                            ...item,
                            client_name: claimedLead.client_name,
                            phone: claimedLead.phone,
                            is_claimed: true,
                        }
                        : item
                );

                state.leftoverLeads = state.leftoverLeads.map((item) =>
                    item.client_id === claimedLead.client_id
                        ? {
                            ...item,
                            client_name: claimedLead.client_name,
                            phone: claimedLead.phone,
                            is_claimed: true,
                        }
                        : item
                );
            })
            .addCase(fetchLeftover.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchLeftover.fulfilled, (state, action) => {
                state.loading = false;
                state.leftoverLeads = action.payload;
            })
            .addCase(fetchLeftover.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })

            .addCase(fetchMy.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchMy.fulfilled, (state, action) => {
                state.loading = false;
                state.myLeads = action.payload;
            })
            .addCase(fetchMy.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
    },
});

export const { clearLeads } = leadsSlice.actions;

export default leadsSlice.reducer;
