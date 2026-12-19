
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { fetchWalletData } from '../../services/walletService';

export const fetchWallet = createAsyncThunk(
  'wallet/fetchWallet',
  async (lawyerId, { rejectWithValue }) => {
    try {
      return await fetchWalletData(lawyerId);
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const initialState = {
  balance: 0,
  bonusPoints: 0,
  purchasedPoints: 0,
  lockedPurchasedPoints: 0,
  totalPoints: 0,
  isGoldMember: false,
  goldActivatedAt: null,
  transactions: [],
  membershipTier: 'free',
  pendingPayment: null,
  loading: false,
  error: null,
  

};

const walletSlice = createSlice({
  name: 'wallet',
  initialState,
  reducers: {
    clearWallet: () => initialState,
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchWallet.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchWallet.fulfilled, (state, action) => {
        state.loading = false;
state.purchasedPoints = action.payload.purchasedPoints;
state.totalPoints = action.payload.totalPoints;
        state.balance = action.payload.balance;
        state.bonusPoints = action.payload.bonusPoints;
        state.lockedPurchasedPoints = action.payload.lockedPurchasedPoints;
        state.totalPoints = action.payload.totalPoints;
        state.isGoldMember = action.payload.isGoldMember;
        state.goldActivatedAt = action.payload.goldActivatedAt;
        state.transactions = action.payload.transactions;
        state.pendingPayment = action.payload.pendingPayment;
        state.membershipTier = action.payload.membershipTier;
      })
      .addCase(fetchWallet.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearWallet } = walletSlice.actions;

export default walletSlice.reducer;
