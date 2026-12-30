import {
  doc,
  getDoc,
  setDoc,
} from "firebase/firestore";

import { db } from "../firebase/firestore";
import {
  defaultAcademySettings,
  type AcademySettings,
} from "../features/settings/types/settings.types";

const settingsRef = doc(
  db,
  "settings",
  "academy",
);

export async function getAcademySettings(): Promise<AcademySettings> {
  const snapshot = await getDoc(settingsRef);

  if (!snapshot.exists()) {
    return defaultAcademySettings;
  }

  return {
    ...defaultAcademySettings,
    ...snapshot.data(),
  } as AcademySettings;
}

export async function saveAcademySettings(
  settings: AcademySettings,
): Promise<void> {
  await setDoc(settingsRef, settings);
}
