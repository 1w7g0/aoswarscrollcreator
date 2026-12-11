import React, { useRef } from "react";
import { useDispatch } from "react-redux";
import { setKeywordAbility, setKeywordIdentity } from "../Keywords/KeywordsSlice";
import {
  setWarscrollControl,
  setWarscrollHealth,
  setWarscrollMove,
  setWarscrollName,
  setWarscrollSave,
  setWarscrollSubtype,
  setWarscrollLore,
  setWarscrollColor,
} from "../Characteristics/CharacteristicsSlice";
import { setAllWeaponNames, setMeleeWeapons, setRangedWeapons } from "../Weapons/WeaponsSlice";
import {
  setFactionName,
  setFactionTemplate,
  setFactionWeaponBanner,
  setGrandAlliance,
} from "../GrandAlliances/GrandAlliancsSlice";
import { setAbilities } from "../Abilities/AbilitiesSlice";
import { setLoadoutBody, setLoadoutPoints } from "../Loadouts/LoadoutSlice";
import { setBattleProfile } from "../BattleProfile/BattleProfileSlice";
import { AppDispatch } from "../../store/store";

/** Loads a saved warscroll (JSON file or share link) into the store. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const applyWarscrollData = (dispatch: AppDispatch, data: any) => {
  const faction = data.faction ?? {};
  const ch = data.characteristics ?? {};
  const weapons = data.weapons ?? {};
  const loadout = data.loadout ?? {};
  const keywords = data.keywords ?? {};

  // Faction
  if (faction.grandAlliance) dispatch(setGrandAlliance(faction.grandAlliance));
  if (faction.factionName) dispatch(setFactionName(faction.factionName));
  if (faction.factionTemplate) dispatch(setFactionTemplate(faction.factionTemplate));
  if (faction.factionWeaponBanner) dispatch(setFactionWeaponBanner(faction.factionWeaponBanner));

  // Characteristics
  if (ch.warscrollName) dispatch(setWarscrollName(ch.warscrollName));
  if (ch.warscrollSubtype) dispatch(setWarscrollSubtype(ch.warscrollSubtype));
  if (ch.warscrollMove) dispatch(setWarscrollMove(ch.warscrollMove));
  if (ch.warscrollSave) dispatch(setWarscrollSave(ch.warscrollSave));
  if (ch.warscrollControl) dispatch(setWarscrollControl(ch.warscrollControl));
  if (ch.warscrollHealth) dispatch(setWarscrollHealth(ch.warscrollHealth));
  dispatch(setWarscrollLore(ch.warscrollLore ?? ""));
  dispatch(setWarscrollColor(ch.warscrollColor ?? ""));

  // Battle profile
  dispatch(setBattleProfile(data.battleProfile ?? {}));

  // Weapons
  if (weapons.meleeWeaponStats) dispatch(setMeleeWeapons(weapons.meleeWeaponStats));
  if (weapons.rangedWeaponStats) dispatch(setRangedWeapons(weapons.rangedWeaponStats));
  if (weapons.allWeaponNames) dispatch(setAllWeaponNames(weapons.allWeaponNames));

  // Abilities
  if (data.abilities?.abilities) dispatch(setAbilities(data.abilities.abilities));

  // Loadouts
  if (loadout.body !== undefined) dispatch(setLoadoutBody(loadout.body));
  if (loadout.points) dispatch(setLoadoutPoints(loadout.points));

  // Keywords
  if (keywords.keywordAbilities) dispatch(setKeywordAbility(keywords.keywordAbilities));
  if (keywords.keywordIdentities) dispatch(setKeywordIdentity(keywords.keywordIdentities));
};

export const ImportData = () => {
  const dispatch = useDispatch<AppDispatch>();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const fileContent = e.target?.result as string;
        if (!fileContent) {
          console.error("File content is empty");
          return;
        }
        applyWarscrollData(dispatch, JSON.parse(fileContent));
      } catch (error) {
        console.error("Error parsing JSON:", error);
      } finally {
        if (fileInputRef.current) fileInputRef.current.value = "";
      }
    };
    reader.readAsText(file);
  };

  const importData = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  return { importData, fileInputRef, handleFileChange };
};
