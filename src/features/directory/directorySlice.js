import { createSlice } from "@reduxjs/toolkit";

const directorySlice = createSlice({
  name: "directory",
  initialState: { searchTerm: "", selectedCity: "", selectedPractice: "" },
  reducers: {
    setSearchTerm(state, action) { state.searchTerm = action.payload; },
    setSelectedCity(state, action) { state.selectedCity = action.payload; },
    setSelectedPractice(state, action) { state.selectedPractice = action.payload; },
    clearDirectoryFilters(state) {
      state.searchTerm = "";
      state.selectedCity = "";
      state.selectedPractice = "";
    }
  }
});

export const {
  setSearchTerm, setSelectedCity, setSelectedPractice, clearDirectoryFilters
} = directorySlice.actions;
export default directorySlice.reducer;