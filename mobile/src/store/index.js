
import { configureStore } from '@reduxjs/toolkit';
import authReducer from '../features/auth/authSlice';
import lawyersReducer from '../features/lawyers/lawyersSlice';
import leadsReducer from '../store/leeds/leedsSlice';
import walletReducer from '../features/wallet/walletSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    lawyers: lawyersReducer,
    leads: leadsReducer,
    wallet: walletReducer,
  },
});
