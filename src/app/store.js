import { configureStore } from "@reduxjs/toolkit";
import uiReducer from "../features/ui/uiSlice";
import directoryReducer from "../features/directory/directorySlice";

export const store = configureStore({
  reducer: {
    ui: uiReducer,
    directory: directoryReducer
  }
});