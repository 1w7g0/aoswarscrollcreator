import { AccordionDetails, MenuItem, TextField } from "@mui/material";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "../../store/store";
import { BattleProfileState, initialBattleProfile, setBattleProfileField } from "./BattleProfileSlice";

export default function BattleProfile() {
  const dispatch = useDispatch();
  const profile = useSelector((state: RootState) => state.battleProfile) ?? initialBattleProfile;

  const set = (field: keyof BattleProfileState) => (e: React.ChangeEvent<HTMLInputElement>) =>
    dispatch(setBattleProfileField({ field, value: e.target.value }));

  return (
    <AccordionDetails sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
      <TextField label="Unit Size" value={profile.unitSize ?? ""} onChange={set("unitSize")} sx={{ width: "14ch" }} />
      <TextField label="Points" value={profile.points ?? ""} onChange={set("points")} sx={{ width: "14ch" }} />
      <TextField
        label="Base size (e.g. 32mm)"
        value={profile.baseSize ?? ""}
        onChange={set("baseSize")}
        sx={{ flexGrow: 1, minWidth: "20ch" }}
      />
      <TextField
        select
        label="Can be reinforced"
        value={profile.canBeReinforced ?? ""}
        onChange={set("canBeReinforced")}
        sx={{ width: "22ch" }}
      >
        <MenuItem value="">{"(hide)"}</MenuItem>
        <MenuItem value="Yes">{"Yes"}</MenuItem>
        <MenuItem value="No">{"No"}</MenuItem>
      </TextField>
      <TextField
        label="Regiment Options (optional, e.g. 0-1 SKYVESSEL, Any INFANTRY)"
        value={profile.regimentOptions ?? ""}
        onChange={set("regimentOptions")}
        fullWidth
      />
      <TextField label="Notes (optional)" value={profile.notes ?? ""} onChange={set("notes")} fullWidth multiline />
    </AccordionDetails>
  );
}
