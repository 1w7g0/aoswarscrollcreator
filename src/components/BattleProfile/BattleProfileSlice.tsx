import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export interface BattleProfileState {
  unitSize: string;
  points: string;
  baseSize: string;
  canBeReinforced: string; // "Yes" | "No" | ""
  regimentOptions: string;
  notes: string;
}

export const initialBattleProfile: BattleProfileState = {
  unitSize: "",
  points: "",
  baseSize: "",
  canBeReinforced: "",
  regimentOptions: "",
  notes: "",
};

export const battleProfileSlice = createSlice({
  name: "battleProfile",
  initialState: initialBattleProfile,
  reducers: {
    setBattleProfileField: (
      state,
      action: PayloadAction<{ field: keyof BattleProfileState; value: string }>
    ) => {
      state[action.payload.field] = action.payload.value;
    },
    setBattleProfile: (_state, action: PayloadAction<Partial<BattleProfileState>>) => ({
      ...initialBattleProfile,
      ...action.payload,
    }),
    resetBattleProfile: () => initialBattleProfile,
  },
});

export const { setBattleProfileField, setBattleProfile, resetBattleProfile } = battleProfileSlice.actions;

export default battleProfileSlice.reducer;
