import { createSlice, PayloadAction } from "@reduxjs/toolkit";
export interface CharacteristicState {
  warscrollName: string;
  warscrollSubtype: string;
  warscrollMove: string;
  warscrollHealth: string;
  warscrollControl: string;
  warscrollSave: string;
  warscrollLore: string;
  warscrollColor: string;
  warscrollCentered: boolean;
}

const initialState: CharacteristicState = {
  warscrollName: "",
  warscrollSubtype: "",
  warscrollMove: "",
  warscrollHealth: "1",
  warscrollControl: "1",
  warscrollSave: "-",
  warscrollLore: "",
  warscrollColor: "", // "" = use the faction colour
  warscrollCentered: false, // stat wheel + description: top of the colour bar, or centred
};

// Our slice!
export const characteristicSlice = createSlice({
  name: "characteristics",
  initialState,
  reducers: {
    // Use the PayloadAction type to declare the contents of `action.payload`
    setWarscrollName: (state, action: PayloadAction<string>) => {
      state.warscrollName = action.payload;
    },
    setWarscrollSubtype: (state, action: PayloadAction<string>) => {
      state.warscrollSubtype = action.payload;
    },
    setWarscrollMove: (state, action: PayloadAction<string>) => {
      state.warscrollMove = action.payload;
    },
    setWarscrollHealth: (state, action: PayloadAction<string>) => {
      state.warscrollHealth = action.payload;
    },
    setWarscrollControl: (state, action: PayloadAction<string>) => {
      state.warscrollControl = action.payload;
    },
    setWarscrollSave: (state, action: PayloadAction<string>) => {
      state.warscrollSave = action.payload;
    },
    setWarscrollLore: (state, action: PayloadAction<string>) => {
      state.warscrollLore = action.payload;
    },
    setWarscrollColor: (state, action: PayloadAction<string>) => {
      state.warscrollColor = action.payload;
    },
    setWarscrollCentered: (state, action: PayloadAction<boolean>) => {
      state.warscrollCentered = action.payload;
    },
    resetCharacteristics: () => initialState,
  },
  // "Create slice will infer the state tupe from the initialState argument"
});

export const {
  setWarscrollName,
  setWarscrollSubtype,
  setWarscrollControl,
  setWarscrollHealth,
  setWarscrollMove,
  setWarscrollSave,
  setWarscrollLore,
  setWarscrollColor,
  setWarscrollCentered,
  resetCharacteristics,
} = characteristicSlice.actions;

export default characteristicSlice.reducer;
