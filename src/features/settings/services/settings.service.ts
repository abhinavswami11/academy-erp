import {
  getAcademySettings as getAcademySettingsRepository,
  saveAcademySettings as saveAcademySettingsRepository,
} from "../../../repositories/settings.repository";
import type { AcademySettings } from "../types/settings.types";

export function getAcademySettings(): Promise<AcademySettings> {
  return getAcademySettingsRepository();
}

export function saveAcademySettings(
  settings: AcademySettings,
): Promise<void> {
  return saveAcademySettingsRepository(settings);
}
