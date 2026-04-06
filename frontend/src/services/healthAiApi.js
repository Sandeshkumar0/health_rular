export const SPECIALIZATION_MAP = {
  cardiologist: 'Cardiologist',
  gastroenterologist: 'Gastroenterologist',
  dermatologist: 'Dermatologist',
  general: 'General Physician',
};

const SPECIALTY_KEYWORDS = [
  { specialty: SPECIALIZATION_MAP.cardiologist, keywords: ['chest', 'heart', 'palpitation', 'breathless', 'bp', 'pressure'] },
  { specialty: SPECIALIZATION_MAP.gastroenterologist, keywords: ['stomach', 'abdomen', 'acidity', 'gas', 'vomit', 'nausea', 'diarrhea'] },
  { specialty: SPECIALIZATION_MAP.dermatologist, keywords: ['skin', 'rash', 'itch', 'allergy', 'eczema', 'acne'] },
];

const CAUSE_LIBRARY = {
  chest: ['Acid reflux', 'Muscle strain', 'Cardiac strain'],
  heart: ['Anxiety-related palpitation', 'Arrhythmia', 'Cardiac stress'],
  stomach: ['Gas or acidity', 'Mild infection', 'Gastritis'],
  skin: ['Contact allergy', 'Fungal irritation', 'Dermatitis'],
  cough: ['Viral infection', 'Allergic irritation', 'Bronchial inflammation'],
  fever: ['Seasonal viral illness', 'Bacterial infection', 'Inflammatory response'],
};

const SEVERE_KEYWORDS = ['severe', 'unbearable', 'crushing', 'faint', 'blood', 'emergency', 'sharp chest pain'];
const MODERATE_KEYWORDS = ['persistent', 'moderate', 'worse', 'increasing'];

const normalizeText = (value = '') => value.toLowerCase().trim();

const extractSeverityNumber = (text) => {
  const match = text.match(/\b(10|[1-9])\b/);
  return match ? Number(match[1]) : null;
};

const inferSeverity = ({ symptoms, duration, severityText }) => {
  const normalizedSymptoms = normalizeText(symptoms);
  const normalizedDuration = normalizeText(duration);
  const normalizedSeverity = normalizeText(severityText);

  const severityNumber = extractSeverityNumber(normalizedSeverity) ?? extractSeverityNumber(normalizedSymptoms);
  if (severityNumber !== null) {
    if (severityNumber >= 8) return 'Severe';
    if (severityNumber >= 5) return 'Moderate';
    return 'Mild';
  }

  if (SEVERE_KEYWORDS.some((word) => normalizedSymptoms.includes(word) || normalizedSeverity.includes(word))) {
    return 'Severe';
  }

  if (
    MODERATE_KEYWORDS.some((word) => normalizedSymptoms.includes(word)) ||
    normalizedDuration.includes('week')
  ) {
    return 'Moderate';
  }

  return 'Mild';
};

const mapSymptomsFallback = (symptoms = '') => {
  const normalized = normalizeText(symptoms);

  const matched = SPECIALTY_KEYWORDS.find(({ keywords }) =>
    keywords.some((keyword) => normalized.includes(keyword)),
  );

  return {
    specialization: matched?.specialty ?? SPECIALIZATION_MAP.general,
    confidence: matched ? 0.88 : 0.62,
  };
};

const getPossibleCauses = (symptoms = '') => {
  const normalized = normalizeText(symptoms);

  const foundEntry = Object.entries(CAUSE_LIBRARY).find(([key]) => normalized.includes(key));
  if (foundEntry) {
    return foundEntry[1];
  }

  return ['Temporary inflammatory response', 'Stress-related discomfort', 'General infection'];
};

const severityAction = {
  Mild: 'Start hydration, rest, and monitor symptoms for 24-48 hours. Book a routine consult if symptoms persist.',
  Moderate: 'Schedule a doctor visit within 24 hours. Avoid self-medication and track changes in symptoms.',
  Severe: 'Seek urgent medical care immediately. If symptoms escalate, use emergency services now.',
};

const askForEmergency = (severity, symptoms) => {
  const normalized = normalizeText(symptoms);
  return severity === 'Severe' || normalized.includes('chest pain') || normalized.includes('difficulty breathing');
};

export async function mapSymptomsToDoctor(symptoms) {
  try {
    const response = await fetch('/api/doctor-mapping', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ symptoms }),
    });

    if (!response.ok) {
      throw new Error(`Doctor mapping API returned ${response.status}`);
    }

    const payload = await response.json();
    return {
      specialization: payload.specialization ?? SPECIALIZATION_MAP.general,
      confidence: payload.confidence ?? 0.7,
      source: 'api',
    };
  } catch {
    const fallback = mapSymptomsFallback(symptoms);
    return { ...fallback, source: 'fallback' };
  }
}

export async function analyzeSymptoms({ symptoms, duration, severityInput }) {
  try {
    const response = await fetch('/api/symptom-analyzer', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ symptoms, duration, severityInput }),
    });

    if (!response.ok) {
      throw new Error(`Symptom API returned ${response.status}`);
    }

    const payload = await response.json();
    return {
      classification: payload.classification,
      possibleCauses: payload.possibleCauses ?? [],
      suggestedAction: payload.suggestedAction,
      recommendedSpecialization: payload.recommendedSpecialization ?? SPECIALIZATION_MAP.general,
      emergency: Boolean(payload.emergency),
      source: 'api',
    };
  } catch {
    const doctorMapping = mapSymptomsFallback(symptoms);
    const classification = inferSeverity({ symptoms, duration, severityText: severityInput });
    return {
      classification,
      possibleCauses: getPossibleCauses(symptoms),
      suggestedAction: severityAction[classification],
      recommendedSpecialization: doctorMapping.specialization,
      emergency: askForEmergency(classification, symptoms),
      source: 'fallback',
    };
  }
}
