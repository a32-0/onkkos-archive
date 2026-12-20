import type { Choice } from "@/domain/choice";
import type { RawProfile } from "@/domain/types/profile";

const CETUS = new Set(["CetusHub4", "SolNode228"]);

export function metOnkko(profile: RawProfile): boolean {
  if (!Array.isArray(profile.Missions)) return true;
  return profile.Missions.some((mission) => CETUS.has(mission.Tag));
}

export function onkkoSpeaks(profile: RawProfile, choice: Choice | null): boolean {
  return metOnkko(profile) && choice !== "off";
}
