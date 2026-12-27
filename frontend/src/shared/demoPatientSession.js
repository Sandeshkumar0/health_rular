import { updateHealthData } from './healthStore';

export const PATIENT_LOGIN_STORAGE_KEY = 'mesys_patient_login_profile_id';

export function selectDemoPatient(profileId) {
  localStorage.setItem(PATIENT_LOGIN_STORAGE_KEY, profileId);
  updateHealthData((current) => ({ ...current, activePatientProfileId: profileId }));
}
