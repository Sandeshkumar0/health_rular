import { useEffect, useState } from 'react';
import { motion as Motion } from 'framer-motion';
import { createProfessionalPrescriptionPdfBlob, toPdfFileName } from '../../shared/pdfUtils';
import { downloadLocalDocument } from '../../shared/localDocuments';

function createPrescriptionBlob(item) {
  return createProfessionalPrescriptionPdfBlob({
    hospitalName: 'MESYS Hospital',
    hospitalTagline: 'District Health Center, Rural Zone - 562110',
    doctorName: item.doctor || 'Dr. MESYS Doctor',
    patientName: item.patientName || 'Patient',
    date: item.date || new Date().toLocaleDateString('en-IN'),
    diagnosis: item.diagnosis || item.notes || 'General follow-up',
    complaints: item.notes || item.details || 'Consultation follow-up',
    observations: item.notes || 'Clinical findings reviewed',
    investigations: Array.isArray(item.recommendedTests) ? item.recommendedTests.join(', ') : 'As needed',
    medicines: item.medicines || item.medicine || item.details || 'Paracetamol 500mg',
    vitals: item.vitals || {},
    icdCode: item.icdCode || 'A09',
    patientId: item.patientId || item.uhid || `UHID-${item.id || '1001'}`,
    opdId: item.rxNo || item.id || `RX-${Date.now()}`,
    signatureName: (item.doctor || 'Dr. MESYS Doctor').replace(/^Dr\.?\s*/i, ''),
  });
}

export default function DoctorPrescriptionsPage({ prescriptions }) {
  const [toast, setToast] = useState('');
  const [selected, setSelected] = useState(null);
  const [list, setList] = useState(prescriptions);

  useEffect(() => {
    setList(prescriptions);
  }, [prescriptions]);

  const showToast = (message) => {
    setToast(message);
    setTimeout(() => setToast(''), 2200);
  };

  const handleView = (item) => {
    setSelected(item);
    showToast(`Opened prescription for ${item.patientName}.`);
  };

  const handleDownload = async (item) => {
    if (item.documentId) {
      try {
        await downloadLocalDocument(item, item.file);
        showToast('Prescription downloaded.');
      } catch (error) {
        showToast(error.message);
      }
      return;
    }
    const blob = createPrescriptionBlob(item);
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = toPdfFileName(item.file || `prescription-${item.id}.pdf`, `prescription-${item.id}`);
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    showToast('Prescription downloaded.');
  };

  const loadDummy = () => {
    setList([
      {
        id: 'demo-rx-1',
        patientName: 'Rajesh Kumar',
        medicine: 'Paracetamol 500mg, Pantoprazole 40mg',
        date: new Date().toLocaleDateString('en-IN'),
        notes: 'Demo entry generated for quick testing.',
      },
    ]);
    showToast('Dummy prescription generated.');
  };

  return (
    <Motion.div
      className="doctor-route-page"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
    >
      <div className="doctor-route-header">
        <h2>Prescription History</h2>
        <p>Latest generated prescriptions.</p>
      </div>

      {list.length ? (
        <section className="doctor-list">
          {list.map((item) => (
            <article key={item.id} className="doctor-list-item">
              <div>
                <div className="doctor-list-item__title">{item.patientName}</div>
                <div className="doctor-list-item__meta">Medicine: {item.medicine}</div>
                <div className="doctor-list-item__meta">Date: {item.date}</div>
              </div>
              <div className="doctor-list-item__actions">
                <button className="btn btn-outline" onClick={() => handleView(item)}>
                  View
                </button>
                <button className="btn btn-primary" onClick={() => handleDownload(item)}>
                  Download
                </button>
              </div>
            </article>
          ))}
        </section>
      ) : (
        <section className="doctor-alert-card">
          <div className="doctor-alert-card__title">No prescriptions available</div>
          <div className="doctor-alert-card__text">Generate dummy data to test button actions.</div>
          <button className="btn btn-primary" style={{ marginTop: 12 }} onClick={loadDummy}>
            Load Dummy Prescription
          </button>
        </section>
      )}

      {selected ? (
        <div className="doctor-prescription-preview-overlay" onClick={() => setSelected(null)}>
          <div className="doctor-prescription-preview-card" onClick={(event) => event.stopPropagation()}>
            <div className="doctor-prescription-preview-head">
              <h3>Prescription Preview</h3>
              <button className="btn btn-outline" onClick={() => setSelected(null)}>
                Close
              </button>
            </div>

            <div className="doctor-prescription-sheet">
              <div className="doctor-prescription-sheet__header">
                <h4>City Life Multi-Specialty Hospital</h4>
                <p>123 Health Avenue, Bhubaneswar, Odisha | +91-90000-00000</p>
                <p>Reg. No: CLMSH/REG/2026/001</p>
              </div>

              <div className="doctor-prescription-sheet__meta">
                <div><strong>Patient:</strong> {selected.patientName || 'Patient'}</div>
                <div><strong>Date:</strong> {selected.date || '-'}</div>
                <div><strong>Doctor:</strong> Dr. MESYS Doctor</div>
                <div><strong>Prescription Ref:</strong> {selected.rxNo || selected.id || '-'}</div>
              </div>

              <div className="doctor-prescription-sheet__section">
                <div><strong>Chief Complaint:</strong> {selected.details || selected.notes || 'Follow-up consultation'}</div>
                <div><strong>Clinical Note:</strong> {selected.notes || 'As documented during consultation.'}</div>
              </div>

              <table className="doctor-prescription-table">
                <thead>
                  <tr>
                    <th>Medication</th>
                    <th>Dosage</th>
                    <th>Frequency</th>
                    <th>Duration</th>
                  </tr>
                </thead>
                <tbody>
                  {(String(selected.medicine || selected.details || 'Paracetamol 500mg')
                    .split(',')
                    .map((entry) => entry.trim())
                    .filter(Boolean)
                  ).map((med, index) => (
                    <tr key={`selected-med-${index}`}>
                      <td>{med}</td>
                      <td>{(med.match(/(\d+\s?(mg|ml|mcg))/i) || [])[1] || 'As advised'}</td>
                      <td>{index % 2 === 0 ? '1-0-1 (Twice daily)' : '0-0-1 (Night)'}</td>
                      <td>{index === 0 ? '7 days' : '5 days'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div className="doctor-prescription-sheet__footer">
                <span>Digital Signature: Dr. MESYS Doctor</span>
                <span>Hospital Stamp Area</span>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {toast ? <div className="doctor-toast">{toast}</div> : null}
    </Motion.div>
  );
}
