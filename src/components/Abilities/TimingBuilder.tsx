import { Autocomplete, Box, MenuItem, TextField, ToggleButton, ToggleButtonGroup, Typography } from "@mui/material";
import { AbilityBanner, AbilityLineColor } from "./AbilitiesInfo";

/* ------------------------------------------------------------------ *
 * Ability timing builder.
 * Timing headers are: [Restriction, ] Timing
 * where Timing is Fixed | Phase | Turn edge | Reaction | Custom.
 * See docs/ability-research.md for where these options come from.
 * ------------------------------------------------------------------ */

export type TimingKind = "fixed" | "phase" | "turn" | "reaction" | "custom";

export interface TimingParts {
  kind: TimingKind;
  fixed: string;
  whose: string; // Your | Enemy | Any
  phase: string; // Hero | Movement | Shooting | Charge | Combat
  edge: string; // Start | End
  reactionPhase: string; // optional phase prefix before "Reaction:"
  who: string;
  what: string;
  forWhom: string;
  condition: string;
}

export const defaultTimingParts: TimingParts = {
  kind: "fixed",
  fixed: "Passive",
  whose: "Your",
  phase: "Hero",
  edge: "Start",
  reactionPhase: "",
  who: "You declared",
  what: "a FIGHT ability",
  forWhom: "for this unit",
  condition: "",
};

export const RestrictionOptions = [
  "Once Per Turn (Army)",
  "Once Per Battle (Army)",
  "Once Per Battle",
  "Once Per Turn",
  "Once Per Battle Round (Army)",
  "Once Per Phase (Army)",
];

const FixedOptions = ["Passive", "Deployment Phase", "Start of Battle Round", "Start of First Battle Round"];
const WhoseOptions = ["Your", "Enemy", "Any"];
const PhaseOptions = ["Hero", "Movement", "Shooting", "Charge", "Combat"];

const ReactionWhoOptions = ["You declared", "Opponent declared", "This unit was picked as the target of"];
const ReactionWhatOptions = [
  "a FIGHT ability",
  "a SHOOT ability",
  "a CHARGE ability",
  "a SPELL ability",
  "a PRAYER ability",
  "a RAMPAGE ability",
  "an ATTACK ability",
  "a MOVE ability",
  "a non-CHARGE MOVE ability",
  "a non-CORE ability",
  "a command",
  "the 'All-out Attack' command",
  "the 'All-out Defence' command",
  "the 'Counter-charge' command",
  "the 'Redeploy' command",
  "the 'Power Through' command",
  "the '<Name>' ability",
];
const ReactionForOptions = [
  "",
  "for this unit",
  'for a unit within 12" of this unit',
  'for a unit wholly within 12" of this unit',
  'for a unit within 12" of and visible to this unit',
  'for a friendly <KEYWORD> unit wholly within 12" of this unit',
  'for a WIZARD within 30" of this unit',
  'for a HERO within 12" of this unit',
  "for a unit in this Regiment of Renown",
];
const ReactionConditionOptions = [
  "",
  "and this unit is in combat",
  "that targeted this unit",
  "in the enemy combat phase",
  "in your movement phase",
  ", it was not set up this turn and it has not used a MOVE ability this turn",
];

export function buildTiming(p: TimingParts): string {
  switch (p.kind) {
    case "fixed":
      return p.fixed;
    case "phase":
      return `${p.whose} ${p.phase} Phase`;
    case "turn":
      return `${p.edge} of ${p.whose === "Enemy" ? "Enemy" : p.whose} Turn`;
    case "reaction": {
      const trigger = [p.who, p.what, p.forWhom].filter((s) => s && s.trim()).join(" ");
      const cond = p.condition?.trim()
        ? p.condition.trim().startsWith(",")
          ? p.condition.trim()
          : " " + p.condition.trim()
        : "";
      const prefix = p.reactionPhase ? p.reactionPhase + ", " : "";
      return `${prefix}Reaction: ${trigger}${cond}`;
    }
    default:
      return "";
  }
}

/** Header colour that matches the timing, or null to leave the user's choice alone. */
export function colorForTiming(p: TimingParts): { banner: string; color: string } | null {
  const byPhase: Record<string, keyof typeof AbilityLineColor> = {
    Hero: "hero",
    Movement: "move",
    Shooting: "shoot",
    Charge: "charge",
    Combat: "combat",
  };
  let key: keyof typeof AbilityLineColor | null = null;
  if (p.kind === "phase") key = byPhase[p.phase];
  if (p.kind === "turn") key = p.edge === "End" ? "end" : "start_deployment";
  if (p.kind === "fixed" && p.fixed !== "Passive") key = "start_deployment";
  if (p.kind === "reaction") {
    const w = p.what.toUpperCase();
    if (w.includes("FIGHT")) key = "combat";
    else if (w.includes("SHOOT")) key = "shoot";
    else if (w.includes("CHARGE") && !w.includes("NON-CHARGE")) key = "charge";
    else if (w.includes("SPELL") || w.includes("PRAYER")) key = "hero";
    else if (w.includes("MOVE")) key = "move";
  }
  if (!key) return null;
  return { banner: AbilityBanner[key], color: AbilityLineColor[key] };
}

interface Props {
  restriction: string; // stored with trailing ", " for backwards compatibility
  timing: string;
  parts?: TimingParts;
  /** true when the user picked a custom header colour, so timing changes leave it alone */
  keepColor?: boolean;
  onChange: (update: {
    ability_restriction?: string;
    ability_timing?: string;
    timing_parts?: TimingParts;
    ability_banner?: string;
    ability_line_color?: string;
  }) => void;
}

const freeSolo = (
  label: string,
  options: string[],
  value: string,
  onChange: (v: string) => void,
  width: string | number = "100%"
) => (
  <Autocomplete
    freeSolo
    disableClearable
    options={options}
    value={value}
    onInputChange={(_e, v) => onChange(v ?? "")}
    sx={{ width }}
    renderInput={(params) => <TextField {...params} label={label} size="small" />}
  />
);

export default function TimingBuilder({ restriction, timing, parts, keepColor, onChange }: Props) {
  const p: TimingParts = { ...defaultTimingParts, ...(parts ?? { kind: timing ? "custom" : "fixed" }) };
  const restrictionValue = restriction.replace(/,\s*$/, "");

  const update = (patch: Partial<TimingParts>) => {
    const next = { ...p, ...patch };
    const out: Parameters<Props["onChange"]>[0] = { timing_parts: next };
    if (next.kind !== "custom") out.ability_timing = buildTiming(next);
    const c = keepColor ? null : colorForTiming(next);
    if (c) {
      out.ability_banner = c.banner;
      out.ability_line_color = c.color;
    }
    onChange(out);
  };

  const select = (label: string, options: string[], value: string, key: keyof TimingParts, width = "16ch") => (
    <TextField
      select
      size="small"
      label={label}
      value={value}
      onChange={(e) => update({ [key]: e.target.value } as Partial<TimingParts>)}
      sx={{ width }}
    >
      {options.map((o) => (
        <MenuItem key={o} value={o}>
          {o || "(none)"}
        </MenuItem>
      ))}
    </TextField>
  );

  const phaseStrings = WhoseOptions.flatMap((w) => PhaseOptions.map((ph) => `${w} ${ph} Phase`));

  return (
    <Box sx={{ width: "100%", display: "flex", flexDirection: "column", gap: 1, mt: 1, mb: 2 }}>
      <Typography variant="body1">{"Ability timing"}</Typography>

      {freeSolo("Restriction (optional)", ["", ...RestrictionOptions], restrictionValue, (v) =>
        onChange({ ability_restriction: v.trim() ? v.trim() + ", " : "" })
      )}

      <ToggleButtonGroup
        exclusive
        size="small"
        value={p.kind}
        onChange={(_e, v: TimingKind | null) => v && update({ kind: v })}
      >
        <ToggleButton value="fixed">{"Passive / Fixed"}</ToggleButton>
        <ToggleButton value="phase">{"Phase"}</ToggleButton>
        <ToggleButton value="turn">{"Start / End of Turn"}</ToggleButton>
        <ToggleButton value="reaction">{"Reaction"}</ToggleButton>
        <ToggleButton value="custom">{"Custom"}</ToggleButton>
      </ToggleButtonGroup>

      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
        {p.kind === "fixed" && select("Timing", FixedOptions, p.fixed, "fixed", "30ch")}
        {p.kind === "phase" && (
          <>
            {select("Whose", WhoseOptions, p.whose, "whose")}
            {select("Phase", PhaseOptions, p.phase, "phase")}
          </>
        )}
        {p.kind === "turn" && (
          <>
            {select("Start / End", ["Start", "End"], p.edge, "edge")}
            {select("Whose", WhoseOptions, p.whose, "whose")}
          </>
        )}
        {p.kind === "reaction" && (
          <>
            {select("Phase first (optional)", ["", ...phaseStrings], p.reactionPhase, "reactionPhase", "28ch")}
            {freeSolo("Who", ReactionWhoOptions, p.who, (v) => update({ who: v }), "34ch")}
            {freeSolo("What (type your own too)", ReactionWhatOptions, p.what, (v) => update({ what: v }), "34ch")}
            {freeSolo("For whom (optional)", ReactionForOptions, p.forWhom, (v) => update({ forWhom: v }))}
            {freeSolo("Extra condition (optional)", ReactionConditionOptions, p.condition, (v) =>
              update({ condition: v })
            )}
          </>
        )}
      </Box>

      <TextField
        size="small"
        fullWidth
        multiline
        label={p.kind === "custom" ? "Timing text" : "Timing text (generated; edit to switch to Custom)"}
        value={timing}
        onChange={(e) => onChange({ ability_timing: e.target.value, timing_parts: { ...p, kind: "custom" } })}
      />
      <Typography variant="caption" sx={{ opacity: 0.7 }}>
        {"Header preview: " + (restriction + timing || "(empty)")}
      </Typography>
    </Box>
  );
}
