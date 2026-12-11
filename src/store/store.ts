import { configureStore, combineReducers, createAction, UnknownAction } from "@reduxjs/toolkit";
import { persistStore, persistReducer } from "redux-persist";
import storage from "redux-persist/lib/storage";

import { abilitiesSlice } from "../components/Abilities/AbilitiesSlice";
import { characteristicSlice } from "../components/Characteristics/CharacteristicsSlice";
import { factionSlice } from "../components/GrandAlliances/GrandAlliancsSlice";
import { keywordsSlice } from "../components/Keywords/KeywordsSlice";
import { loadoutSlice } from "../components/Loadouts/LoadoutSlice";
import { warscrollCardSlice } from "../components/WarscrollCard/WarscrollCardSlice";
import { weaponsSlice } from "../components/Weapons/WeaponsSlice";
import { battleProfileSlice } from "../components/BattleProfile/BattleProfileSlice";

// Combine reducers
const appReducer = combineReducers({
  faction: factionSlice.reducer,
  warscroll: warscrollCardSlice.reducer,
  characteristics: characteristicSlice.reducer,
  keywords: keywordsSlice.reducer,
  weapons: weaponsSlice.reducer,
  abilities: abilitiesSlice.reducer,
  loadout: loadoutSlice.reducer,
  battleProfile: battleProfileSlice.reducer,
});

type AppState = ReturnType<typeof appReducer>;

/** The parts of the state that make up a warscroll (saved in JSON files and share links). */
export const WARSCROLL_KEYS = [
  "faction",
  "characteristics",
  "battleProfile",
  "weapons",
  "abilities",
  "loadout",
  "keywords",
] as const;

/**
 * Replaces the whole warscroll in one go. Every field not in the payload goes back to its default,
 * so nothing from the previous warscroll is left behind.
 */
export const loadWarscroll = createAction<Partial<Record<(typeof WARSCROLL_KEYS)[number], object>>>(
  "warscroll/loadAll"
);

const rootReducer = (state: AppState | undefined, action: UnknownAction): AppState => {
  if (loadWarscroll.match(action) && state) {
    const defaults = appReducer(undefined, { type: "@@warscroll/defaults" });
    const next = { ...state } as Record<string, unknown>;
    for (const key of WARSCROLL_KEYS) {
      const loaded = action.payload[key];
      next[key] = { ...defaults[key], ...(loaded && typeof loaded === "object" ? loaded : {}) };
    }
    return next as AppState;
  }
  return appReducer(state, action);
};

// Persist config
const persistConfig = {
  key: "root",
  storage,
};

// Persisted reducer
const persistedReducer = persistReducer(persistConfig, rootReducer);

// Configure store
export const store = configureStore({
  reducer: persistedReducer,
});

// Persistor
export const persistor = persistStore(store);

// Infer the `RootState` and `AppDispatch` types from the store itself
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
