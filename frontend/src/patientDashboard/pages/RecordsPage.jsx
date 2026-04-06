import { useState } from 'react';
import { Upload, FileText, Download, Eye, CheckCircle2 } from 'lucide-react';
import MesysLogo from '../components/common/MesysLogo';
import { usePatientData } from '../../shared/usePatientData';
import { downloadPdfFromLines, toPdfFileName } from '../../shared/pdfUtils';

export default function RecordsPage() {
  const [sub, setSub] = useState('history');
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [actionMessage, setActionMessage] = useState('');
  const [diagnosisPreview, setDiagnosisPreview] = useState(null);
  const [prescriptionPreview, setPrescriptionPreview] = useState(null);
  const { data, updateData } = usePatientData();
  const { records, prescriptions, labReports } = data;

  const showMessage = (message) => {
    setActionMessage(message);
    setTimeout(() => setActionMessage(''), 2200);
  };

  const handleUpload = (type) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = type === 'lab' ? '.pdf,.jpg,.jpeg,.png,.dcm' : '.pdf,.jpg,.jpeg,.png';

    input.onchange = (event) => {
      const file = event.target.files?.[0];
      if (!file) return;

      setUploading(true);
      
      // Simulate upload progress
      let progress = 0;
      const interval = setInterval(() => {
        progress += Math.random() * 30;
        if (progress >= 90) progress = 90;
        setUploadProgress(progress);
      }, 200);

      setTimeout(() => {
        clearInterval(interval);
        setUploadProgress(100);

        const formattedDate = new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
        const fileUrl = URL.createObjectURL(file);

        updateData((current) => {
          return {
            ...current,
            labReports: [
              {
                id: Date.now(),
                name: file.name.split('.')[0],
                date: formattedDate,
                file: file.name,
                fileUrl,
                status: 'completed',
              },
              ...current.labReports,
            ],
          };
        });

        setTimeout(() => {
          setUploading(false);
          setUploadProgress(0);
        }, 500);
      }, 1500);
    };

    input.click();
  };

  const openPreview = (type, item) => {
    if (type === 'prescription') {
      const linkedRecord =
        records.find((entry) => String(entry.date || '') === String(item.date || '')) ||
        records.find(
          (entry) =>
            String(entry.doctor || '').toLowerCase().includes(String(item.doctor || '').toLowerCase().replace('dr. ', '')),
        ) ||
        null;

      const medicineText =
        linkedRecord?.medicines ||
        item.medicine ||
        item.notes ||
        'Paracetamol 500mg, Pantoprazole 40mg, Aspirin 75mg';
      const medicineList = String(medicineText)
        .split(',')
        .map((entry) => entry.trim())
        .filter(Boolean);

      const medicineRows = medicineList.map((entry, index) => {
        const dosageMatch = entry.match(/(\d+\s?(mg|ml|mcg))/i);
        const dosage = dosageMatch ? dosageMatch[1] : 'As advised';
        const generic = entry.replace(/\d+\s?(mg|ml|mcg)/gi, '').trim() || entry;
        const key = entry.toLowerCase();
        let frequency = '1-0-1 (Twice a day)';
        let duration = '5 days';
        let foodTiming = 'After Food';
        if (key.includes('pantoprazole')) {
          frequency = '1-0-0 (Once in the morning)';
          duration = '7 days';
          foodTiming = 'Before Food';
        } else if (key.includes('aspirin')) {
          frequency = '0-0-1 (Once at night)';
          duration = '10 days';
        } else if (key.includes('ors')) {
          frequency = 'SOS (As needed)';
          duration = '2 days';
        } else if (index > 1) {
          frequency = '0-1-0 (Once in afternoon)';
          duration = '5 days';
        }
        return {
          brandGeneric: `${entry} (${generic})`,
          dosage,
          frequency,
          duration,
          foodTiming,
        };
      });

      setPrescriptionPreview({
        date: item.date || new Date().toLocaleDateString('en-IN'),
        doctor: item.doctor || 'MESYS Doctor',
        diagnosis: linkedRecord?.diagnosis || item.notes || 'General follow-up consultation',
        symptoms: linkedRecord?.symptoms || 'Routine follow-up and symptom review',
        medicines: medicineRows,
      });
      return;
    }

    if (item?.fileUrl) {
      window.open(item.fileUrl, '_blank', 'noopener,noreferrer');
      return;
    }
    showMessage('Preview unavailable for this file.');
  };

  const downloadFile = (name, url) => {
    if (!url) {
      downloadPdfFromLines({
        fileName: toPdfFileName(name, `medical-file-${Date.now()}`),
        title: 'Medical File',
        lines: [
          `File: ${name || 'Medical Document'}`,
          `Patient: ${data.patient?.name || 'Patient'}`,
          `Generated: ${new Date().toLocaleString('en-IN')}`,
        ],
      });
      showMessage('PDF download started.');
      return;
    }

    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = toPdfFileName(name, `medical-file-${Date.now()}`);
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    showMessage('Download started.');
  };

  const viewDiagnosisRecord = (record) => {
    setDiagnosisPreview(record);
  };

  const downloadDiagnosisRecord = (record) => {
    const payload = [
      `Diagnosis Report`,
      `Patient: ${data.patient?.name || 'Patient'}`,
      `Diagnosis: ${record.diagnosis}`,
      `Date: ${record.date}`,
      `Doctor: ${record.doctor}`,
      `Symptoms: ${record.symptoms}`,
      `Medicines: ${record.medicines}`,
    ];
    downloadPdfFromLines({
      fileName: `diagnosis-${record.id}.pdf`,
      title: 'Diagnosis Report',
      lines: payload,
    });
    showMessage('Diagnosis report downloaded.');
  };

  return (
    <div className="page">
      <div className="page-hero">
        <div className="page-hero-content">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
            <MesysLogo size="icon" />
            <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.7)' }}>MESYS Health</span>
          </div>
          <h1>Medical Records</h1>
          <p>All your health documents, safe and organized forever</p>
        </div>
        <div className="page-hero-badge">🔒 Encrypted and Secure</div>
      </div>

      <div className="sub-tabs-premium">
        {[
          { id: 'history', label: 'Diagnosis History', icon: '📋' },
          { id: 'prescriptions', label: 'Prescriptions', icon: '💊' },
          { id: 'labs', label: 'Lab Reports', icon: '🔬' },
        ].map((tab) => (
          <button 
            key={tab.id} 
            className={`sub-tab-premium${sub === tab.id ? ' active' : ''}`} 
            onClick={() => setSub(tab.id)}
          >
            <span className="tab-icon">{tab.icon}</span>
            {tab.label}
          </button>
        ))}
      </div>

      {actionMessage ? <div className="alert-strip alert-info">{actionMessage}</div> : null}

      {/* ====== DIAGNOSIS HISTORY ====== */}
      {sub === 'history' && (
        <div className="records-grid-premium">
          {records.length === 0 ? (
            <div className="empty-state-modern">
              <div className="empty-icon">📋</div>
              <p className="empty-title">No diagnosis records yet</p>
              <p className="empty-text">Your medical records will appear here once added by your doctor</p>
            </div>
          ) : (
            records.map((record) => (
              <div key={record.id} className="record-card-modern">
                <div style={{ flex: 1 }}>
                  <div className="record-header-modern">
                    <div>
                      <h3 className="record-diagnosis">{record.diagnosis}</h3>
                      <p className="record-meta">{record.date} · Dr. {record.doctor}</p>
                    </div>
                  </div>

                  <div className="record-details-modern">
                    <div className="detail-section">
                      <label className="detail-label">Symptoms</label>
                      <p className="detail-value">{record.symptoms}</p>
                    </div>
                    <div className="detail-section">
                      <label className="detail-label">Medicines</label>
                      <p className="detail-value">{record.medicines}</p>
                    </div>
                  </div>
                </div>

                <span className={`severity-badge severity-${record.severity}`}>
                  {record.severity === 'mild' ? '✓ Mild' : record.severity === 'moderate' ? '⚠ Moderate' : '! Severe'}
                </span>

                <div className="record-actions-modern">
                  <button className="btn-modern btn-secondary" onClick={() => viewDiagnosisRecord(record)}>
                    <Eye size={14} /> View
                  </button>
                  <button className="btn-modern btn-primary" onClick={() => downloadDiagnosisRecord(record)}>
                    <Download size={14} /> Download
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* ====== PRESCRIPTIONS (READ-ONLY - Doctor Uploads) ====== */}
      {sub === 'prescriptions' && (
        <div className="prescriptions-section-modern">
          <div style={{ marginBottom: '20px' }}>
            <h2 className="section-title-modern">📋 Your Prescriptions</h2>
            <p className="section-description-modern">All prescriptions uploaded by your doctors</p>
          </div>

          {prescriptions.length === 0 ? (
            <div className="empty-state-modern">
              <div className="empty-icon">💊</div>
              <p className="empty-title">No prescriptions yet</p>
              <p className="empty-text">Prescriptions uploaded by your doctors will appear here</p>
            </div>
          ) : (
            <div className="prescriptions-grid-modern">
              {prescriptions.map((item) => (
                <div key={item.id} className="prescription-card-modern">
                  <div className="prescription-header">
                    <div>
                      <h4 className="prescription-doctor">{item.file}</h4>
                      <p className="prescription-date">{item.date} · Dr. {item.doctor}</p>
                    </div>
                    <span className="badge-success">✓ Active</span>
                  </div>

                  {item.notes && <p className="prescription-notes">{item.notes}</p>}

                  <div className="prescription-actions">
                    <button 
                      className="btn-action btn-preview" 
                      onClick={() => openPreview('prescription', item)}
                      title="View prescription"
                    >
                      <Eye size={14} /> Preview
                    </button>
                    <button 
                      className="btn-action btn-download" 
                      onClick={() => downloadFile(item.file, item.fileUrl)}
                      title="Download prescription"
                    >
                      <Download size={14} /> Download
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ====== LAB REPORTS (Patient Upload) ====== */}
      {sub === 'labs' && (
        <div className="labs-section-modern">
          <div className="upload-zone-modern" onClick={() => handleUpload('lab')}>
            <div className={`upload-content${uploading ? ' uploading' : ''}`}>
              <Upload size={38} className="upload-icon-modern" />
              <h3 className="upload-title">Upload Lab Report</h3>
              <p className="upload-subtitle">Blood Test, X-Ray, MRI, CT Scan, Ultrasound — all formats welcome</p>
              <p className="upload-hint">Click to browse or drag & drop • PDF, JPG, PNG, DICOM • Max 50MB</p>
              
              {uploading && (
                <div className="progress-bar-modern">
                  <div 
                    className="progress-fill" 
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
              )}
            </div>
          </div>

          {labReports.length > 0 && (
            <>
              <h3 className="reports-title-modern" style={{ marginTop: '32px', marginBottom: '16px' }}>📊 Your Lab Reports</h3>
              <div className="labs-grid-modern">
                {labReports.map((item) => (
                  <div key={item.id} className="lab-report-card-modern">
                    <div className="lab-header">
                      <div className="lab-info">
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
                          <FileText size={20} className="lab-icon" />
                          <h4 className="lab-name">{item.name}</h4>
                        </div>
                        <p className="lab-date">{item.date}</p>
                      </div>
                      <div className="lab-badge">
                        <CheckCircle2 size={14} style={{ marginRight: '4px' }} />
                        Uploaded
                      </div>
                    </div>

                    <div className="lab-actions">
                      <button 
                        className="btn-action btn-preview" 
                        onClick={() => openPreview('lab', item)}
                        title="Preview lab report"
                      >
                        <Eye size={14} /> Preview
                      </button>
                      <button 
                        className="btn-action btn-download" 
                        onClick={() => downloadFile(item.file, item.fileUrl)}
                        title="Download lab report"
                      >
                        <Download size={14} /> Download
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      )}

      {diagnosisPreview ? (
        <div className="records-preview-overlay" onClick={() => setDiagnosisPreview(null)}>
          <div className="records-preview-card" onClick={(event) => event.stopPropagation()}>
            <div className="records-preview-head">
              <h3>Diagnosis Record Preview</h3>
              <button className="btn btn-outline btn-sm" onClick={() => setDiagnosisPreview(null)}>
                Close
              </button>
            </div>
            <div className="records-preview-grid">
              <div className="records-preview-item">
                <span className="records-preview-label">Diagnosis</span>
                <strong>{diagnosisPreview.diagnosis}</strong>
              </div>
              <div className="records-preview-item">
                <span className="records-preview-label">Doctor</span>
                <strong>Dr. {diagnosisPreview.doctor}</strong>
              </div>
              <div className="records-preview-item">
                <span className="records-preview-label">Date</span>
                <strong>{diagnosisPreview.date}</strong>
              </div>
              <div className="records-preview-item">
                <span className="records-preview-label">Severity</span>
                <strong>{diagnosisPreview.severity || 'Moderate'}</strong>
              </div>
            </div>
            <div className="records-preview-section">
              <div className="records-preview-title">Symptoms</div>
              <p>{diagnosisPreview.symptoms}</p>
            </div>
            <div className="records-preview-section">
              <div className="records-preview-title">Medicines Advised</div>
              <p>{diagnosisPreview.medicines}</p>
            </div>
          </div>
        </div>
      ) : null}

      {prescriptionPreview ? (
        <div className="records-preview-overlay" onClick={() => setPrescriptionPreview(null)}>
          <div className="records-preview-card prescription-preview-card" onClick={(event) => event.stopPropagation()}>
            <div className="records-preview-head">
              <h3>Prescription Preview</h3>
              <button className="btn btn-outline btn-sm" onClick={() => setPrescriptionPreview(null)}>
                Close
              </button>
            </div>

            <div className="prescription-sheet">
              <div className="prescription-sheet__header">
                <h4>City Life Multi-Specialty Hospital</h4>
                <p>123 Health Avenue, Bhubaneswar, Odisha | +91-90000-00000</p>
                <p>Reg. No: CLMSH/REG/2026/001</p>
              </div>

              <div className="prescription-sheet__meta">
                <div><strong>Name:</strong> {data.patient?.name || 'Patient'}</div>
                <div><strong>Age/Gender:</strong> {data.patient?.age || '-'} / {data.patient?.gender || '-'}</div>
                <div><strong>Date:</strong> {prescriptionPreview.date}</div>
                <div><strong>Weight:</strong> {data.vitalsHistory?.[0]?.weight || '-'} kg</div>
              </div>

              <div className="prescription-sheet__section">
                <div><strong>Chief Complaint:</strong> {prescriptionPreview.symptoms}</div>
                <div><strong>Diagnosis:</strong> {prescriptionPreview.diagnosis}</div>
              </div>

              <table className="prescription-table">
                <thead>
                  <tr>
                    <th>Medication (Brand + Generic)</th>
                    <th>Dosage</th>
                    <th>Frequency</th>
                    <th>Duration</th>
                  </tr>
                </thead>
                <tbody>
                  {prescriptionPreview.medicines.map((med, index) => (
                    <tr key={`med-${index}`}>
                      <td>{med.brandGeneric}</td>
                      <td>{med.dosage}</td>
                      <td>{med.frequency}</td>
                      <td>{med.duration}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div className="prescription-sheet__section">
                <div><strong>Patient Instructions:</strong></div>
                {prescriptionPreview.medicines.map((med, index) => (
                  <div key={`inst-${index}`} className="prescription-inst-row">
                    <strong>{med.foodTiming}:</strong> {med.brandGeneric}
                  </div>
                ))}
                <div className="prescription-inst-row"><strong>Red Flag:</strong> Stop medicine and call doctor if rash, breathing issue, or severe vomiting appears.</div>
              </div>

              <div className="prescription-sheet__footer">
                <span>Digital Signature: Dr. {prescriptionPreview.doctor}</span>
                <span>Hospital Stamp Area</span>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
