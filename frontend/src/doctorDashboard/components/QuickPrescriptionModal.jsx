import { useState } from 'react';

const INITIAL_MED = { name: '', dose: '' };

export default function QuickPrescriptionModal({ patientName, onSend, onCancel, onGeneratePdf }) {
  const [diagnosis, setDiagnosis] = useState('');
  const [medicines, setMedicines] = useState([{ ...INITIAL_MED }]);
  const [notes, setNotes] = useState('');

  const updateMedicine = (index, key, value) => {
    setMedicines((prev) => prev.map((item, idx) => (idx === index ? { ...item, [key]: value } : item)));
  };

  const addMedicine = () => setMedicines((prev) => [...prev, { ...INITIAL_MED }]);
  const removeMedicine = (index) => setMedicines((prev) => prev.filter((_, idx) => idx !== index));

  const getMedicinesText = () =>
    medicines
      .filter((item) => item.name.trim())
      .map((item) => `${item.name} (${item.dose || 'dose pending'})`)
      .join(', ');

  const handleSend = () => {
    if (!diagnosis.trim()) {
      alert('Please enter diagnosis');
      return;
    }
    if (!getMedicinesText()) {
      alert('Please add at least one medicine');
      return;
    }

    const payload = {
      diagnosis,
      medicines: getMedicinesText(),
      notes,
    };

    onSend?.(payload);
    resetForm();
  };

  const handleGeneratePdf = async () => {
    if (!diagnosis.trim() || !getMedicinesText()) {
      alert('Please fill diagnosis and medicines first');
      return;
    }
    await onGeneratePdf?.({
      diagnosis,
      medicines: getMedicinesText(),
      notes,
    });
  };

  const resetForm = () => {
    setDiagnosis('');
    setMedicines([{ ...INITIAL_MED }]);
    setNotes('');
  };

  return (
    <div className="modal-overlay" onClick={onCancel}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>📋 Quick Prescription</h2>
          <button className="close-btn" onClick={onCancel}>✕</button>
        </div>

        <div className="modal-content">
          <div className="form-group">
            <label className="form-label">Patient: {patientName}</label>
          </div>

          <div className="form-group">
            <label className="form-label">Diagnosis *</label>
            <textarea
              className="form-input"
              rows={2}
              placeholder="e.g., Hypertension, Follow-up post-fever care"
              value={diagnosis}
              onChange={(e) => setDiagnosis(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Prescribed Medicines *</label>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {medicines.map((med, idx) => (
                <div key={`med-${idx}`} style={{ display: 'flex', gap: 8, alignItems: 'flex-end' }}>
                  <input
                    className="form-input"
                    placeholder="Medicine name"
                    style={{ flex: 2 }}
                    value={med.name}
                    onChange={(e) => updateMedicine(idx, 'name', e.target.value)}
                  />
                  <input
                    className="form-input"
                    placeholder="Dose & frequency"
                    style={{ flex: 1 }}
                    value={med.dose}
                    onChange={(e) => updateMedicine(idx, 'dose', e.target.value)}
                  />
                  {medicines.length > 1 && (
                    <button
                      className="btn-remove"
                      onClick={() => removeMedicine(idx)}
                      style={{
                        padding: '8px 12px',
                        background: '#ffebee',
                        border: 'none',
                        borderRadius: '6px',
                        color: '#c62828',
                        cursor: 'pointer',
                        fontWeight: 600,
                        fontSize: '12px',
                      }}
                    >
                      Remove
                    </button>
                  )}
                </div>
              ))}
              <button
                className="btn-add"
                onClick={addMedicine}
                style={{
                  padding: '8px 16px',
                  background: '#e3f2fd',
                  border: 'none',
                  borderRadius: '6px',
                  color: '#1565c0',
                  cursor: 'pointer',
                  fontWeight: 600,
                  fontSize: '12px',
                  alignSelf: 'flex-start',
                }}
              >
                + Add Medicine
              </button>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Notes (Optional)</label>
            <textarea
              className="form-input"
              rows={2}
              placeholder="e.g., Take with food, Avoid dairy products"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>
        </div>

        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onCancel}>
            Cancel
          </button>
          <button className="btn btn-secondary" onClick={handleGeneratePdf}>
            Generate PDF
          </button>
          <button className="btn btn-primary" onClick={handleSend}>
            ✓ Send to Patient
          </button>
        </div>
      </div>
    </div>
  );
}
