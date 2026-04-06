export function calcBMI(heightCm, weightKg) {
  return heightCm && weightKg ? (weightKg / ((heightCm / 100) ** 2)).toFixed(1) : '--';
}

export function bmiStatus(value) {
  if (value < 18.5) return ['low', 'Underweight'];
  if (value < 25) return ['normal', 'Normal'];
  if (value < 30) return ['high', 'Overweight'];
  return ['high', 'Obese'];
}

export function bpStatus(systolic) {
  if (systolic < 120) return ['normal', 'Normal'];
  if (systolic < 130) return ['normal', 'Elevated'];
  if (systolic < 140) return ['high', 'High Stage 1'];
  return ['high', 'High Stage 2'];
}

export function hrStatus(heartRate) {
  if (heartRate < 60) return ['low', 'Low'];
  if (heartRate <= 100) return ['normal', 'Normal'];
  return ['high', 'High'];
}

export function spo2Status(spo2) {
  if (spo2 >= 96) return ['normal', 'Normal'];
  if (spo2 >= 91) return ['high', 'Low'];
  return ['high', 'Critical'];
}

export function nowTime() {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}
