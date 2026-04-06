import { useEffect, useState } from 'react';
import { getHealthData, subscribeHealthData, updateHealthData } from './healthStore';

export function usePatientData() {
  const [data, setData] = useState(() => getHealthData());

  useEffect(() => {
    const unsubscribe = subscribeHealthData(setData);
    return unsubscribe;
  }, []);

  return {
    data,
    updateData: (updater) => updateHealthData(updater),
  };
}
