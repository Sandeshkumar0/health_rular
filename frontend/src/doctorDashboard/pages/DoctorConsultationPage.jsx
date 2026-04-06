import { useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import PrescriptionForm from '../components/route/PrescriptionForm';
import { DEFAULT_PRESCRIPTION_FORM, DOCTOR_ROUTE_PATIENTS } from '../data/doctorRouteData';
import { generatePrescriptionPdf } from '../services/doctorApi';

export default function DoctorConsultationPage({ onSavePrescription }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [notes, setNotes] = useState('');

  const patient = DOCTOR_ROUTE_PATIENTS[id] || DOCTOR_ROUTE_PATIENTS['1'];

  const summary = useMemo(
    () => [
      { label: 'Problem', value: patient.problem },
      { label: 'Blood Pressure', value: patient.vitals.bloodPressure },
      { label: 'Heart Rate', value: patient.vitals.heartRate },
      { label: 'Temperature', value: patient.vitals.temperature },
    ],
    [patient],
  );

  const handleSave = (form) => {
    const firstMedicine = form.medicines?.[0];
    onSavePrescription({
      patientName: patient.name,
      medicine: firstMedicine?.name || 'Prescription saved',
      date: 'Today',
    });
    navigate('/doctor/prescriptions');
  };

  const handleGenerate = async (form) => {
    const medicineText = (form.medicines || [])
      .map((item) => [item.name, item.dosage, item.frequency, item.duration].filter(Boolean).join(' '))
      .join(', ');

    await generatePrescriptionPdf({
      doctorName: 'MESYS Doctor',
      patientName: patient.name,
      diagnosis: form.diagnosis || patient.problem,
      medicines: medicineText || 'No medicines listed',
      notes: form.notes || 'No additional notes',
    });
  };

  return (
    <div className="doctor-route-page">
      <div className="doctor-route-header">
        <h2>Consultation</h2>
        <p>Capture notes and generate prescription.</p>
      </div>

      <div className="doctor-consultation-layout">
        <section className="doctor-consultation-summary">
          <h3>Patient Summary</h3>
          <div className="doctor-consultation-summary__name">{patient.name}</div>
          {summary.map((item) => (
            <div key={item.label} className="doctor-consultation-summary__item">
              <span>{item.label}</span>
              <span>{item.value}</span>
            </div>
          ))}
        </section>

        <section className="doctor-consultation-tools">
          <div className="doctor-content-card">
            <h3>Consultation Tools</h3>
            <div className="doctor-consult-panel">
              <button className="btn btn-primary">Video Call</button>
              <button className="btn btn-outline">Voice Note</button>
              <button className="btn btn-outline">Add Notes</button>
            </div>
            <div className="doctor-form__group">
              <label>Notes</label>
              <textarea rows="4" value={notes} onChange={(event) => setNotes(event.target.value)} />
            </div>
          </div>

          <div className="doctor-content-card">
            <h3>Prescription</h3>
            <PrescriptionForm
              initialValues={DEFAULT_PRESCRIPTION_FORM}
              onGenerate={handleGenerate}
              onSaveDraft={() => undefined}
              onSave={handleSave}
            />
          </div>
        </section>
      </div>
    </div>
  );
}
