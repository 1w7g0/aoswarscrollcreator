import { FactionNames } from "./FactionTemplateLinks";

/** Wahapedia AoS4 faction accent colours (their .dsColorBgXX classes). */
export const FactionColors: Record<string, string> = {
  [FactionNames.Bonesplittaz]: "#3d5d4a", // BS
  [FactionNames.BeastsOfChaos]: "#433d24", // BoC
  [FactionNames.BladesOfKhorne]: "#5b0606", // BoK
  [FactionNames.CitiesOfSigmar]: "#560d23", // CoS
  [FactionNames.DaughtersOfKhaine]: "#4f1d2b", // DoK
  [FactionNames.DisciplesOfTzeench]: "#016980", // DoT
  [FactionNames.FleshEaterCourts]: "#45030c", // FE
  [FactionNames.Fyreslayers]: "#8f2302", // FY
  [FactionNames.GloomspiteGitz]: "#465c40", // GG
  [FactionNames.HedonitesOfSlaanesh]: "#4f133c", // HS
  [FactionNames.HelsmithsOfHashut]: "#662956", // HoH
  [FactionNames.IdonethDeepkin]: "#024240", // ID
  [FactionNames.KharadronOverlords]: "#774c3a", // KO
  [FactionNames.LuminethRealmLords]: "#004a61", // LRL
  [FactionNames.MaggotkinOfNurgle]: "#435007", // MoN
  [FactionNames.Nighthaunt]: "#334c3c", // NT
  [FactionNames.OgorMawtribes]: "#3f4a48", // OM
  [FactionNames.OrrukWarclans]: "#344b2f", // IJ / KB
  [FactionNames.OssiarchBonereapers]: "#334c3c", // OB
  [FactionNames.Seraphon]: "#3b757c", // SN
  [FactionNames.Skaven]: "#3d411b", // ST
  [FactionNames.SlavesToDarkness]: "#5b0606", // StD
  [FactionNames.SonsOfBehemat]: "#453232", // SoB
  [FactionNames.SoulblightGravelords]: "#46030c", // SG
  [FactionNames.StormcastEternals]: "#856b0f", // SE
  [FactionNames.Sylvaneth]: "#446042", // SY
};

export const DEFAULT_FACTION_COLOR = "#774c3a";

export const factionColor = (factionName: string) => FactionColors[factionName] ?? DEFAULT_FACTION_COLOR;
