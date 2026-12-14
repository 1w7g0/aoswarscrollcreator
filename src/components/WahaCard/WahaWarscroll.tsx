import React, { useEffect, useRef } from "react";
import { Box } from "@mui/material";
import { useDispatch, useSelector } from "react-redux";
import { toPng } from "html-to-image";
import { RootState } from "../../store/store";
import { resetDownload } from "../WarscrollCard/WarscrollCardSlice";
import { Ability } from "../Abilities/Abilities";
import { AbilityLineColor } from "../Abilities/AbilitiesInfo";
import { initialBattleProfile } from "../BattleProfile/BattleProfileSlice";
import { MeleeWeaponStats } from "../Weapons/MeleeWeapons";
import { weaponAbilityList } from "../Weapons/WeaponAbilities";
import { RangedWeaponStats } from "../Weapons/RangedWeapons";
import RichText, { Keyword, KeywordList } from "./WahaRichText";
import { withExactStyles } from "./exactStyles";
import { factionColor } from "../GrandAlliances/FactionColors";
import "./WahaWarscroll.css";

/*
 * Markup mirrors wahapedia.ru/aos4 warscroll pages (class names kept the same)
 * so WahaWarscroll.css can follow their stylesheet rule-for-rule.
 */

/** .wahaContainer width: Wahapedia's 1000px desktop datasheet plus 12px padding each side. */
const CARD_WIDTH = 1024;

const asset = (name: string) => `${import.meta.env.BASE_URL}waha/${name}.png`;

/** Wahapedia ability header colours, keyed by the app's phase colour values. */
const HEADER_COLORS: Record<string, string> = {
  [AbilityLineColor.start_deployment]: "#000000",
  [AbilityLineColor.hero]: "#76602b",
  [AbilityLineColor.move]: "#606362",
  [AbilityLineColor.shoot]: "#28435c",
  [AbilityLineColor.charge]: "#a34d14",
  [AbilityLineColor.combat]: "#802022",
  [AbilityLineColor.end]: "#5e4a79",
  [AbilityLineColor.defensive]: "#3d5b26",
};

const ICONS: Record<string, string> = {
  "Battle Damaged": "abDamage",
  Control: "abControl",
  Defensive: "abDefensive",
  Movement: "abMovement",
  Offensive: "abOffensive",
  Rallying: "abRallying",
  Shooting: "abShooting",
  Special: "abSpecial",
};

/** Black PNG shape recoloured to `color` (replaces Wahapedia's per-faction CSS filters). */
const masked = (name: string, color: string): React.CSSProperties => ({
  backgroundColor: color,
  WebkitMaskImage: `url(${asset(name)})`,
  maskImage: `url(${asset(name)})`,
});

function CornerFrame({ color, children }: { color: string; children: React.ReactNode }) {
  const c = (n: number) => <td className={`Corner22f_${n}`} style={masked(`Corner22_${n}f`, color)} />;
  return (
    <div className="Corner22f stretchTable" style={{ padding: 0, width: "100%", boxSizing: "border-box" }}>
      <table className="stretchTable">
        <tbody>
          <tr>
            {c(1)}
            {c(2)}
            {c(3)}
          </tr>
          <tr>
            {c(8)}
            <td className="Corner22f_9">{children}</td>
            {c(4)}
          </tr>
          <tr>
            {c(7)}
            {c(6)}
            {c(5)}
          </tr>
        </tbody>
      </table>
    </div>
  );
}

function AbilityBlock({ ability, last }: { ability: Ability; last: boolean }) {
  const lc = ability.ability_line_color ?? "";
  const color = HEADER_COLORS[lc] ?? (lc.startsWith("#") ? lc : "#000000");
  const header = `${ability.ability_restriction ?? ""}${ability.ability_timing ?? ""}`.trim() || "Passive";
  const icon = ICONS[ability.ability_icon];
  const value = ability.ability_type && ability.ability_type !== "Standard" ? ability.ability_type_value : "";
  const keywords = (ability.keywords ?? "").split(",").filter((k) => k.trim());

  return (
    <div className="BreakInsideAvoid">
      <table className="abTable">
        <tbody>
          <tr>
            <td className="abCut" style={masked("abCutLeft", color)} />
            <td className="abHeader" style={{ backgroundColor: color }}>
              {value && <span className="abValue">{value}</span>}
              {icon && <img className="abLogo" src={asset(icon)} alt="" />}
              <RichText text={header} />
            </td>
            <td className="abCut" style={masked("abCutRight", color)} />
          </tr>
        </tbody>
      </table>
      <div style={{ borderColor: color }} className="abBody abIsReaction">
        <b>
          {(ability.name || "Ability").toUpperCase()}
          {ability.name_desc && ":"}
        </b>{" "}
        {ability.name_desc && (
          <span className="legend4">
            <RichText text={ability.name_desc} />
            <div className="spc" />
          </span>
        )}
        {ability.declare_desc && (
          <>
            <div>
              <br />
            </div>
            <b>Declare:</b> <RichText text={ability.declare_desc} />
          </>
        )}
        {ability.effect_desc && (
          <>
            {/* Wahapedia: <br><br> after a Declare line, otherwise the same <div><br></div> gap Declare gets */}
            {ability.declare_desc ? (
              <>
                <br />
                <br />
              </>
            ) : (
              <div>
                <br />
              </div>
            )}
            <b>Effect:</b> <RichText text={ability.effect_desc} />
          </>
        )}
      </div>
      {keywords.length > 0 && (
        <table className="abKeywords" style={{ borderColor: color }}>
          <tbody>
            <tr>
              <td className="abKeywordsHeader" style={{ backgroundColor: color }}>
                <Keyword word="KEYWORDS" />
              </td>
              <td className="abKeywordsBodyText">
                <KeywordList items={keywords} />
              </td>
            </tr>
          </tbody>
        </table>
      )}
      {/* Wahapedia spaces abilities with <div><br></div>, except after the last one */}
      {!last && (
        <div>
          <br />
        </div>
      )}
    </div>
  );
}

const stat = (value: string, overridden?: boolean) => (overridden ? "See below" : value || "-");

function WeaponRows({
  weapons,
  ranged,
  closesTable,
}: {
  weapons: (MeleeWeaponStats | RangedWeaponStats)[];
  ranged: boolean;
  closesTable: boolean;
}) {
  // Border classes follow Wahapedia: ranged rows divide after the name (wsBorderL) and before Rng (wsBorderM);
  // melee rows have no Rng value, so the empty Rng cell carries the divider (wsBorderL). The table's last row
  // uses the "_" variants, which add the bottom border.
  return (
    <>
      {weapons.map((w, i) => {
        const u = closesTable && i === weapons.length - 1 ? "_" : "";
        const o = (w.isOverride ? w.override?.[0] : undefined) as Record<string, boolean> | undefined;
        const range = ranged ? (w as RangedWeaponStats).range : "";
        const nameB = ranged ? "wsBorderL" : "wsBorderN";
        // The weapon form defaults the ability to "-"; like Wahapedia, show nothing for a weapon without one.
        const ability = weaponAbilityList(w.ability).join(", ");
        return (
          <tbody key={i} className={`bkg bkg${i % 2}`}>
            <tr className="wsDataRow wsDataRow_short">
              <td colSpan={7} style={{ borderWidth: 0 }}>
                {w.name}
                {ability && (
                  <>
                    {" ["}
                    <span className="wsWeaponAbility">
                      <RichText text={ability} />
                    </span>
                    {"]"}
                  </>
                )}
              </td>
            </tr>
            <tr className="wsDataRow">
              <td className={`wsDataCell_long wsBorderN${u}`} />
              <td className={`wsDataCell_short ${nameB}${u}`} />
              <td className={`wsDataCell_long ${nameB}${u}`}>
                {w.name}
                {ability && (
                  <>
                    <br />
                    <span className="wsWeaponAbility">
                      <RichText text={ability} />
                    </span>
                  </>
                )}
              </td>
              <td className={`${ranged ? "wsBorderM" : "wsBorderL"}${u} wsCell`}>
                {ranged ? stat(range ? range.replace(/"?$/, '"') : "", o?.range) : ""}
              </td>
              <td className={`wsBorderM${u} wsCell`}>{stat(w.atk, o?.atk)}</td>
              <td className={`wsBorderM${u} wsCell`}>{stat(w.toHit, o?.toHit)}</td>
              <td className={`wsBorderM${u} wsCell`}>{stat(w.toWound, o?.toWound)}</td>
              <td className={`wsBorderM${u} wsCell`}>{stat(w.rend, o?.rend)}</td>
              <td className={`wsBorderR${u} wsCell`}>{stat(w.damage, o?.damage)}</td>
            </tr>
          </tbody>
        );
      })}
    </>
  );
}

function WeaponHeader({ ranged }: { ranged: boolean }) {
  const cls = ranged ? "wsHeaderCellName_RangedWeapons" : "wsHeaderCellName_MeleeWeapons";
  const icon = { backgroundImage: `url(${asset(ranged ? "abShooting" : "abOffensive")})` };
  return (
    <tbody>
      <tr className="wsHeaderRow">
        <td className={`${cls} wsDataCell_long`} style={icon} />
        <td className="wsHeaderCellName">
          <div className={`${cls} wsDataCell_short`} style={icon} />
          <span className="wsDataCell_long">{ranged ? "RANGED WEAPONS" : "MELEE WEAPONS"}</span>
        </td>
        <td className="wsHeaderCell">{ranged ? "Rng" : ""}</td>
        <td className="wsHeaderCell">{"Atk"}</td>
        <td className="wsHeaderCell">{"Hit"}</td>
        <td className="wsHeaderCell">{"Wnd"}</td>
        <td className="wsHeaderCell">{"Rnd"}</td>
        <td className="wsHeaderCell">{"Dmg"}</td>
      </tr>
    </tbody>
  );
}

function Title({ faction, name, subtype, short }: { faction: string; name: string; subtype: string; short: boolean }) {
  return (
    <div className={short ? "wsHeader_short" : "wsHeader_long"}>
      <div className="nails-header">
        <span className="nails">•</span>
        {faction} WARSCROLL
        <span className="nails">•</span>
      </div>
      <div className="wsHeaderWrap_c">
        <div className="wsHeader">
          <div className="wsHeaderIn">{name || "Unnamed Warscroll"}</div>
          {subtype && <div className="wsSubtype">{subtype}</div>}
        </div>
      </div>
    </div>
  );
}

const WahaWarscroll: React.FC = () => {
  const ref = useRef<HTMLDivElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const outerRef = useRef<HTMLDivElement>(null);
  const fitRef = useRef<HTMLDivElement>(null);
  const dispatch = useDispatch();
  const triggerDownload = useSelector((s: RootState) => s.warscroll.triggerDownload);

  const factionName = useSelector((s: RootState) => s.faction.factionName);
  const customFactionName = useSelector((s: RootState) => s.faction.customFactionName);
  const c = useSelector((s: RootState) => s.characteristics);
  const keywordIdentities = useSelector((s: RootState) => s.keywords.keywordIdentities);
  const keywordAbilities = useSelector((s: RootState) => s.keywords.keywordAbilities);
  const melee = useSelector((s: RootState) => s.weapons.meleeWeaponStats);
  const ranged = useSelector((s: RootState) => s.weapons.rangedWeaponStats);
  const abilities = useSelector((s: RootState) => s.abilities.abilities);
  const loadoutBody = useSelector((s: RootState) => s.loadout.body);
  const loadoutPoints = useSelector((s: RootState) => s.loadout.points);
  const bp = useSelector((s: RootState) => s.battleProfile) ?? initialBattleProfile;

  const color = c.warscrollColor || factionColor(factionName);
  // Like Wahapedia, the ward bubble comes from a "Ward (x+)" keyword.
  const ward = [...keywordAbilities, ...keywordIdentities]
    .map((k) => k.match(/^\s*ward\s*\(\s*(\d)\s*\+?\s*\)\s*$/i)?.[1])
    .find(Boolean)
    ?.concat("+");
  const faction = (customFactionName?.length ? customFactionName : factionName) || "";

  useEffect(() => {
    if (!triggerDownload) return;
    const node = ref.current;
    if (node) {
      // The on-screen scale is a transform on an ancestor, so the export is always full size.
      // Browsers draw text into images without ClearType, so it comes out thinner than on screen;
      // .wahaExport adds a hairline text stroke while exporting to make up the weight.
      node.classList.add("wahaExport");
      withExactStyles(() => toPng(node, { pixelRatio: 2, backgroundColor: "#ffffff" }))
        .then((url) => {
          const a = document.createElement("a");
          a.href = url;
          a.download = (c.warscrollName || "warscroll") + "_Warscroll.png";
          a.click();
        })
        .catch((e) => console.error("PNG export failed", e))
        .finally(() => node.classList.remove("wahaExport"));
    }
    dispatch(resetDownload());
  }, [triggerDownload, dispatch, c.warscrollName]);

  // Fixed desktop layout. When the pane is narrower (small window or browser zoom), the card is
  // laid out at full size and shrunk like a picture, so its formatting never changes.
  useEffect(() => {
    const outer = outerRef.current;
    const fitBox = fitRef.current;
    const box = boxRef.current;
    if (!outer || !fitBox || !box) return;
    const fit = () => {
      const cs = getComputedStyle(outer);
      const available = outer.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      const scale = Math.min(1, available / CARD_WIDTH);
      box.style.transform = scale < 1 ? `scale(${scale})` : "";
      fitBox.style.height = `${box.offsetHeight * scale}px`;
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(outer);
    ro.observe(box); // card height changes as content is edited
    return () => ro.disconnect();
  }, []);

  const hasProfile = bp.unitSize || bp.points || bp.baseSize || bp.canBeReinforced || bp.regimentOptions || bp.notes;
  const points = loadoutPoints.filter((p) => p.trim());

  return (
    <Box component="main" className="wahaScroll" ref={outerRef}>
      <div className="wahaFit" ref={fitRef}>
      <div className="wahaContainer" ref={boxRef}>
      <div className="datasheet" ref={ref} style={{ ["--ds-color" as string]: color }}>
        <Title faction={faction} name={c.warscrollName} subtype={c.warscrollSubtype} short />
        <div className={c.warscrollCentered ? "wsCharLegend wsCharCentered" : "wsCharLegend"}>
          <CornerFrame color={color}>
            <div
              className={ward ? "AoS_profile AoS_profile_Ward" : "AoS_profile"}
              style={
                {
                  "--profile-big": `url(${asset(ward ? "AoS4_profile_with_FNP1" : "AoS4_profile1")})`,
                } as React.CSSProperties
              }
            >
              <div className="wsMove">{c.warscrollMove ? c.warscrollMove.replace(/"?$/, '"') : "-"}</div>
              <div className="wsWounds">{c.warscrollHealth}</div>
              <div className="wsSave">{c.warscrollSave}</div>
              <div className="wsBravery">{c.warscrollControl}</div>
              {ward && <div className="wsWard">{ward}</div>}
            </div>
            {c.warscrollLore && (
              <div className="ShowFluff wsLegend">
                <RichText text={c.warscrollLore} />
              </div>
            )}
          </CornerFrame>
        </div>

        <div className="wsBody">
          <div className="wsBodyTop">
            <Title faction={faction} name={c.warscrollName} subtype={c.warscrollSubtype} short={false} />

            {(ranged.length > 0 || melee.length > 0) && (
              <div className="wsTable">
                <table className="wTable">
                  {ranged.length > 0 && (
                    <>
                      <WeaponHeader ranged />
                      <WeaponRows weapons={ranged} ranged closesTable={melee.length === 0} />
                    </>
                  )}
                  {melee.length > 0 && (
                    <>
                      <WeaponHeader ranged={false} />
                      <WeaponRows weapons={melee} ranged={false} closesTable />
                    </>
                  )}
                </table>
              </div>
            )}

            <div className="Columns2_AoS">
              {hasProfile && (
                <>
                  <div className="BreakInsideAvoid PitchedBattleProfile">
                    <div className="wsAbilityHeader">{"BATTLE PROFILE"}</div>
                    <br />
                    {bp.unitSize && (
                      <>
                        <span className="redfont">Unit Size</span>
                        <b>: </b>
                        {bp.unitSize}
                        {"      "}
                      </>
                    )}
                    {bp.points && (
                      <>
                        <span className="redfont">Points</span>
                        <b>: </b>
                        {bp.points}
                      </>
                    )}
                    {(bp.unitSize || bp.points) && <br />}
                    {bp.baseSize && (
                      <>
                        <span className="redfont">Base size</span>
                        <b>: </b>
                        {bp.baseSize}
                        <br />
                      </>
                    )}
                    {bp.canBeReinforced && (
                      <div>
                        <b>Can be reinforced: </b>
                        {bp.canBeReinforced}
                      </div>
                    )}
                    {bp.regimentOptions && (
                      <div>
                        <b>Regiment Options: </b>
                        <RichText text={bp.regimentOptions} />
                      </div>
                    )}
                    {bp.notes && (
                      <div>
                        <b>Notes: </b>
                        <RichText text={bp.notes} />
                      </div>
                    )}
                  </div>
                  <div>
                    <br />
                  </div>
                </>
              )}

              {(loadoutBody || points.length > 0) && (
                <div className="BreakInsideAvoid">
                  <span className="wsDescription">
                    {loadoutBody && (
                      <div className="wsLoadoutBody">
                        <RichText text={loadoutBody} />
                      </div>
                    )}
                    {points.length > 0 && (
                      <ul>
                        {points.map((p, i) => (
                          <li key={i}>
                            <RichText text={p} />
                          </li>
                        ))}
                      </ul>
                    )}
                    <div>
                      <br />
                    </div>
                  </span>
                </div>
              )}

              {abilities.map((a, i) => (
                <AbilityBlock key={i} ability={a} last={i === abilities.length - 1} />
              ))}
            </div>
          </div>

          {(keywordAbilities.length > 0 || keywordIdentities.length > 0) && (
            <div className="wsBodyBottom">
              <div style={{ clear: "both" }}>
                <br />
              </div>
              <table className="wsKeywordTable">
                <tbody>
                  <tr>
                    <td rowSpan={2} className="wsKeywordHeader">
                      <div style={{ fontWeight: 700, fontFamily: "'Minion-Pro',serif" }}>{"KEYWORDS"}</div>
                    </td>
                    <td className="wsKeywordLine1">
                      <KeywordList items={keywordAbilities} />
                    </td>
                  </tr>
                  <tr>
                    <td className="wsKeywordLine2">
                      <KeywordList items={keywordIdentities} />
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
      </div>
      </div>
    </Box>
  );
};

export default WahaWarscroll;
