import { configureStore } from "@reduxjs/toolkit";
import uiReducer from "../features/ui/uiSlice";
import directoryReducer from "../features/directory/directorySlice";
import lawyersReducer from "../features/lawyers/lawyersSlice"

export const store = configureStore({
  reducer: {
    ui: uiReducer,
    directory: directoryReducer,
    lawyers: lawyersReducer
  }
});