import { useEffect, useState } from 'react';
import { getHealthData, subscribeHealthData, updateHealthData } from './healthStore';

export function usePatientData() {
  // Initialize from persisted snapshot to avoid empty-first render across dashboards.
  const [data, setData] = useState(() => getHealthData());

  useEffect(() => {
    // Subscribe once; storage layer already multiplexes same-tab + cross-tab updates.
    const unsubscribe = subscribeHealthData(setData);
    return unsubscribe;
  }, []);

  return {
    data,
    // Expose functional updater so callers can safely compose business transitions.
    updateData: (updater) => updateHealthData(updater),
  };
}
