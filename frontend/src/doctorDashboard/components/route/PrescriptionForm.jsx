import { useState } from 'react';

const LAB_TEST_OPTIONS = ['ECG', 'Troponin I', 'Chest X-ray', 'CBC', 'Lipid Profile', 'Echocardiogram'];
const MEDICINE_SUGGESTIONS = [
  'Paracetamol 500mg',
  'Aspirin 75mg',
  'Pantoprazole 40mg',
  'Azithromycin 500mg',
  'Montelukast 10mg',
  'ORS',
];
const FREQUENCY_OPTIONS = ['Once a day', 'Twice a day', 'Thrice a day'];
const DRAFT_STORAGE_KEY = 'mesys_doctor_route_prescription_draft_v1';

function hydrateMedicines(initialValues) {
  const list = Array.isArray(initialValues?.medicines) ? initialValues.medicines : [];
  return list.map((item, index) => ({
    id: item.id || `med-seed-${index}`,
    name: item.name || '',
    dosage: item.dosage || '',
    frequency: item.frequency || '',
    duration: item.duration || '',
    instructions: item.instructions || '',
  }));
}

export default function PrescriptionForm({ initialValues, onGenerate, onSave, onSaveDraft }) {
  const [diagnosis, setDiagnosis] = useState(initialValues?.diagnosis || '');
  const [notes, setNotes] = useState(initialValues?.notes || '');
  const [medicineName, setMedicineName] = useState(initialValues?.medicineName || '');
  const [dosage, setDosage] = useState(initialValues?.dosage || '');
  const [frequency, setFrequency] = useState(initialValues?.frequency || FREQUENCY_OPTIONS[0]);
  const [duration, setDuration] = useState(initialValues?.duration || '');
  const [instructions, setInstructions] = useState(initialValues?.instructions || '');
  const [medicines, setMedicines] = useState(() => hydrateMedicines(initialValues));
  const [recommendedTests, setRecommendedTests] = useState(initialValues?.recommendedTests || []);
  const [statusText, setStatusText] = useState('');

  const addMedicine = () => {
    const normalizedName = medicineName.trim();
    if (!normalizedName) {
      setStatusText('Enter medicine name before adding.');
      return;
    }

    const newMedicine = {
      id: `med-${Date.now()}`,
      name: normalizedName,
      dosage: dosage.trim(),
      frequency: frequency.trim(),
      duration: duration.trim(),
      instructions: instructions.trim(),
    };

    setMedicines((prev) => [newMedicine, ...prev]);
    setMedicineName('');
    setDosage('');
    setFrequency(FREQUENCY_OPTIONS[0]);
    setDuration('');
    setInstructions('');
    setStatusText(`Added medicine: ${normalizedName}`);
  };

  const removeMedicine = (medicineId) => {
    setMedicines((prev) => prev.filter((item) => item.id !== medicineId));
    setStatusText('Medicine removed.');
  };

  const toggleTest = (testName) => {
    setRecommendedTests((prev) =>
      prev.includes(testName) ? prev.filter((item) => item !== testName) : [...prev, testName],
    );
  };

  const buildPayload = () => {
    const pendingMedicineName = medicineName.trim();
    const pendingMedicine =
      pendingMedicineName
        ? {
            name: pendingMedicineName,
            dosage: dosage.trim(),
            frequency: frequency.trim(),
            duration: duration.trim(),
            instructions: instructions.trim(),
          }
        : null;

    const normalizedMeds = medicines.map(({
      name,
      dosage: medDosage,
      frequency: medFrequency,
      duration: medDuration,
      instructions: medInstructions,
    }) => ({
      name: name.trim(),
      dosage: medDosage.trim(),
      frequency: medFrequency.trim(),
      duration: medDuration.trim(),
      instructions: medInstructions.trim(),
    }));

    const medicineList = pendingMedicine ? [pendingMedicine, ...normalizedMeds] : normalizedMeds;

    return {
      diagnosis: diagnosis.trim(),
      notes: notes.trim(),
      medicines: medicineList,
      recommendedTests,
    };
  };

  const handleGenerate = async () => {
    const payload = buildPayload();
    if (!payload.diagnosis) {
      setStatusText('Add diagnosis before generating PDF.');
      return;
    }
    try {
      await onGenerate?.(payload);
      setStatusText('Prescription PDF generated.');
    } catch {
      setStatusText('Could not generate prescription PDF.');
    }
  };

  const handleSaveDraft = () => {
    const payload = buildPayload();
    localStorage.setItem(
      DRAFT_STORAGE_KEY,
      JSON.stringify({
        ...payload,
        savedAt: new Date().toISOString(),
      }),
    );
    onSaveDraft?.(payload);
    setStatusText('Draft saved successfully.');
  };

  const handleSave = () => {
    const payload = buildPayload();
    if (!payload.diagnosis) {
      setStatusText('Diagnosis is required before saving.');
      return;
    }
    if (!payload.medicines.length) {
      setStatusText('Add at least one medicine before saving.');
      return;
    }
    onSave?.(payload);
    setStatusText('Prescription saved and sent.');
  };

  return (
    <form className="doctor-form" onSubmit={(event) => event.preventDefault()}>
      <div className="doctor-form-grid">
        <div className="doctor-form-col">
          <div className="doctor-form__group">
            <label>Diagnosis</label>
            <textarea
              rows="3"
              value={diagnosis}
              onChange={(event) => setDiagnosis(event.target.value)}
              placeholder="Enter diagnosis"
            />
          </div>
          <div className="doctor-form__group">
            <label>Notes & Instructions</label>
            <textarea
              rows="4"
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              placeholder="Follow-up instructions"
            />
          </div>
        </div>

        <div className="doctor-form-col">
          <div className="doctor-form__group">
            <label>Medicine Name</label>
            <input
              value={medicineName}
              onChange={(event) => setMedicineName(event.target.value)}
              list="doctor-medicine-options"
              placeholder="e.g. Aspirin 75mg"
            />
            <datalist id="doctor-medicine-options">
              {MEDICINE_SUGGESTIONS.map((option) => (
                <option key={option} value={option} />
              ))}
            </datalist>
          </div>
          <div className="doctor-form__row">
            <div className="doctor-form__group">
              <label>Dosage</label>
              <input
                value={dosage}
                onChange={(event) => setDosage(event.target.value)}
                placeholder="e.g. 500mg"
              />
            </div>
            <div className="doctor-form__group">
              <label>Frequency</label>
              <select value={frequency} onChange={(event) => setFrequency(event.target.value)}>
                {FREQUENCY_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>
            <div className="doctor-form__group">
              <label>Duration</label>
              <input
                value={duration}
                onChange={(event) => setDuration(event.target.value)}
                placeholder="e.g. 5 days"
              />
            </div>
          </div>
          <div className="doctor-form__group">
            <label>Instructions</label>
            <input
              value={instructions}
              onChange={(event) => setInstructions(event.target.value)}
              placeholder="After food"
            />
          </div>
          <button type="button" className="btn btn-outline doctor-add-med" onClick={addMedicine}>
            + Add Medicine
          </button>

          {medicines.length > 0 ? (
            <div className="doctor-meds-list">
              {medicines.map((item) => (
                <div key={item.id} className="doctor-meds-item">
                  <div className="doctor-meds-item__head">
                    <div>
                      <div className="doctor-meds-name">{item.name}</div>
                      <div className="doctor-meds-meta">
                        {item.dosage || 'Dosage not set'} - {item.frequency || 'Frequency not set'} - {item.duration || 'Duration not set'}
                      </div>
                    </div>
                    <button
                      type="button"
                      className="doctor-meds-remove"
                      onClick={() => removeMedicine(item.id)}
                    >
                      Remove
                    </button>
                  </div>
                  <div className="doctor-meds-note">{item.instructions || 'No instructions added.'}</div>
                </div>
              ))}
            </div>
          ) : null}
        </div>
      </div>

      <div className="doctor-form__group doctor-tests-section">
        <label>Recommended Lab Tests</label>
        <div className="doctor-tests-grid">
          {LAB_TEST_OPTIONS.map((test) => (
            <label key={test} className="doctor-test-option">
              <input
                type="checkbox"
                checked={recommendedTests.includes(test)}
                onChange={() => toggleTest(test)}
              />
              <span>{test}</span>
            </label>
          ))}
        </div>
      </div>

      {statusText ? <div className="doctor-form-status">{statusText}</div> : null}

      <div className="doctor-form__actions doctor-action-bar">
        <button type="button" className="btn btn-outline" onClick={handleGenerate}>
          Generate PDF
        </button>
        <button type="button" className="btn btn-secondary" onClick={handleSaveDraft}>
          Save Draft
        </button>
        <button type="button" className="btn btn-primary" onClick={handleSave}>
          Save & Send
        </button>
      </div>
    </form>
  );
}
