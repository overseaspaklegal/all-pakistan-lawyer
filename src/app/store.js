import { configureStore } from "@reduxjs/toolkit";
import uiReducer from "../features/ui/uiSlice";
import directoryReducer from "../features/directory/directorySlice";
import lawyersReducer from "../features/lawyers/lawyersSlice"
import authReducer from "../features/auth/authSlice"

export const store = configureStore({
  reducer: {
    ui: uiReducer,
    directory: directoryReducer,
    lawyers: lawyersReducer,
    auth: authReducer
  }
});