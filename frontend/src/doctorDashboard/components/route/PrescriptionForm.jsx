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
const DRAFT_STORAGE_KEY = 'mesys_doctor_route_prescription_draft_v2';
const INITIAL_VITALS = {
  bp: '',
  pulse: '',
  temp: '',
  weight: '',
  spo2: '',
  rr: '',
  height: '',
  bmi: '',
};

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

export default function PrescriptionForm({ caseId, onGenerate, onSave }) {
  const draftKey = `${DRAFT_STORAGE_KEY}:${caseId}`;
  const [initialValues] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(draftKey)) || {};
    } catch {
      return {};
    }
  });
  const [diagnosis, setDiagnosis] = useState(initialValues?.diagnosis || '');
  const [notes, setNotes] = useState(initialValues?.notes || '');
  const [icdCode, setIcdCode] = useState(initialValues?.icdCode || '');
  const [followUpDate, setFollowUpDate] = useState(initialValues?.followUpDate || '');
  const [medicineName, setMedicineName] = useState(initialValues?.medicineName || '');
  const [dosage, setDosage] = useState(initialValues?.dosage || '');
  const [frequency, setFrequency] = useState(initialValues?.frequency || FREQUENCY_OPTIONS[0]);
  const [duration, setDuration] = useState(initialValues?.duration || '');
  const [instructions, setInstructions] = useState(initialValues?.instructions || '');
  const [medicines, setMedicines] = useState(() => hydrateMedicines(initialValues));
  const [vitals, setVitals] = useState(() => ({
    ...INITIAL_VITALS,
    ...(initialValues?.vitals || {}),
  }));
  const [recommendedTests, setRecommendedTests] = useState(initialValues?.recommendedTests || []);
  const [statusText, setStatusText] = useState('');

  const updateVital = (key, value) => {
    setVitals((prev) => ({ ...prev, [key]: value }));
  };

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
      icdCode: icdCode.trim(),
      followUpDate: followUpDate || '',
      vitals,
    };
  };

  const handleAutoFill = () => {
    const followUp = new Date();
    followUp.setDate(followUp.getDate() + 7);
    const followUpIso = followUp.toISOString().slice(0, 10);

    setDiagnosis('Acute Viral Fever with mild dehydration');
    setNotes('Hydration, rest, ORS and warning signs explained. Follow-up in one week.');
    setIcdCode('A09');
    setFollowUpDate(followUpIso);
    setVitals({
      bp: '120/80',
      pulse: '72',
      temp: '98.6',
      weight: '70',
      spo2: '98',
      rr: '18',
      height: '170',
      bmi: '24.2',
    });
    setRecommendedTests(['CBC', 'Lipid Profile']);

    setMedicineName('Paracetamol 500mg');
    setDosage('500mg');
    setFrequency('Twice a day');
    setDuration('5 days');
    setInstructions('After food');

    setMedicines([
      {
        id: `med-autofill-${Date.now()}`,
        name: 'ORS Sachet',
        dosage: '1 sachet',
        frequency: 'Thrice a day',
        duration: '3 days',
        instructions: 'Mix in clean water and sip slowly',
      },
      {
        id: `med-autofill-${Date.now() + 1}`,
        name: 'Pantoprazole 40mg',
        dosage: '40mg',
        frequency: 'Once a day',
        duration: '5 days',
        instructions: 'Before breakfast',
      },
    ]);
    setStatusText('Dummy data auto-filled successfully.');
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
      draftKey,
      JSON.stringify({
        ...payload,
        savedAt: new Date().toISOString(),
      }),
    );
    setStatusText('Draft saved successfully.');
  };

  const handleSave = async () => {
    const payload = buildPayload();
    if (!payload.diagnosis) {
      setStatusText('Diagnosis is required before saving.');
      return;
    }
    if (!payload.medicines.length) {
      setStatusText('Add at least one medicine before saving.');
      return;
    }
    try {
      await onSave?.(payload);
      localStorage.removeItem(draftKey);
      setStatusText('Prescription saved and sent.');
    } catch {
      setStatusText('Could not save this prescription.');
    }
  };

  const previewRows = (() => {
    const rows = medicines.map((item) => ({
      id: item.id,
      name: item.name,
      frequency: item.frequency,
      duration: item.duration,
      instructions: item.instructions,
    }));
    if (medicineName.trim()) {
      rows.unshift({
        id: 'draft-row',
        name: medicineName.trim(),
        frequency: frequency.trim(),
        duration: duration.trim(),
        instructions: instructions.trim(),
      });
    }
    return rows;
  })();

  return (
    <form className="doctor-form doctor-rx-writer" onSubmit={(event) => event.preventDefault()}>
      <div className="doctor-rx-head">
        <button type="button" className="btn btn-primary doctor-rx-autofill" onClick={handleAutoFill}>
          Auto-Fill with Gemini AI
        </button>
      </div>

      <div className="doctor-rx-vitals">
        <div className="doctor-rx-vitals__title">Patient Vitals</div>
        <div className="doctor-rx-vitals__grid">
          <label className="doctor-rx-vital"><span>BP</span><input value={vitals.bp} onChange={(event) => updateVital('bp', event.target.value)} /></label>
          <label className="doctor-rx-vital"><span>Pulse</span><input value={vitals.pulse} onChange={(event) => updateVital('pulse', event.target.value)} /></label>
          <label className="doctor-rx-vital"><span>Temp</span><input value={vitals.temp} onChange={(event) => updateVital('temp', event.target.value)} /></label>
          <label className="doctor-rx-vital"><span>Weight</span><input value={vitals.weight} onChange={(event) => updateVital('weight', event.target.value)} /></label>
          <label className="doctor-rx-vital"><span>SPO2</span><input value={vitals.spo2} onChange={(event) => updateVital('spo2', event.target.value)} /></label>
          <label className="doctor-rx-vital"><span>RR</span><input value={vitals.rr} onChange={(event) => updateVital('rr', event.target.value)} /></label>
          <label className="doctor-rx-vital"><span>Height</span><input value={vitals.height} onChange={(event) => updateVital('height', event.target.value)} /></label>
          <label className="doctor-rx-vital"><span>BMI</span><input value={vitals.bmi} onChange={(event) => updateVital('bmi', event.target.value)} /></label>
        </div>
      </div>

      <div className="doctor-form-grid">
        <div className="doctor-form-col">
          <div className="doctor-form__split">
            <div className="doctor-form__group">
              <label>Diagnosis</label>
              <textarea
                rows="3"
                value={diagnosis}
                onChange={(event) => setDiagnosis(event.target.value)}
                placeholder="Enter diagnosis"
              />
            </div>
            <div className="doctor-form__group doctor-icd-field">
              <label>ICD Code</label>
              <input
                value={icdCode}
                onChange={(event) => setIcdCode(event.target.value)}
                placeholder="A09"
              />
            </div>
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
          <div className="doctor-inline-head">
            <label>Medications</label>
            <button type="button" className="doctor-inline-link" onClick={addMedicine}>
              + Add Drug
            </button>
          </div>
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

      <div className="doctor-rx-table-card">
        <div className="doctor-rx-table-head">
          <div>Drug Name</div>
          <div>Freq</div>
          <div>Days</div>
          <div>Instructions</div>
        </div>
        <div className="doctor-rx-table-body">
          {previewRows.length ? (
            previewRows.map((item) => (
              <div key={item.id} className="doctor-rx-table-row">
                <div>{item.name || 'Drug Name'}</div>
                <div>{item.frequency || '1-0-1'}</div>
                <div>{item.duration || '5'}</div>
                <div>{item.instructions || 'After food'}</div>
              </div>
            ))
          ) : (
            <div className="doctor-rx-table-row doctor-rx-table-row--empty">
              <div>Drug Name</div>
              <div>1-0-1</div>
              <div>5</div>
              <div>After food</div>
            </div>
          )}
        </div>
      </div>

      <div className="doctor-rx-followup">
        <div className="doctor-form__group">
          <label>Next Follow-up Visit</label>
          <input
            type="date"
            value={followUpDate}
            onChange={(event) => setFollowUpDate(event.target.value)}
          />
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
        <button type="button" className="btn btn-outline" onClick={handleSaveDraft}>
          Save Draft
        </button>
        <button type="button" className="btn btn-secondary" onClick={handleGenerate}>
          Download PDF
        </button>
        <button type="button" className="btn btn-primary" onClick={handleSave}>
          Save & Send
        </button>
      </div>
    </form>
  );
}
