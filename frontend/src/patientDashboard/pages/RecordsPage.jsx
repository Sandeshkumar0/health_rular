import { useState } from 'react';
import {
  Upload,
  FileText,
  Download,
  Eye,
  CheckCircle2,
  Send,
  MessageCircle,
} from 'lucide-react';
import MesysLogo from '../components/common/MesysLogo';
import { usePatientData } from '../../shared/usePatientData';
import { downloadClinicalReportPdf } from '../../shared/pdfUtils';
import { DOCUMENT_ACCEPT, saveLocalDocument, previewLocalDocument, downloadLocalDocument } from '../../shared/localDocuments';

function formatSharePayload(patientName, item, linkedRecord) {
  const diagnosis = item.diagnosis || linkedRecord?.diagnosis || 'Not recorded';
  const symptomLine = linkedRecord?.symptoms || 'Please review the attached prescription details.';
  return [
    `MESYS Prescription Update`,
    `Patient: ${patientName}`,
    `Doctor: Dr. ${item?.doctor || 'MESYS Doctor'}`,
    `Date: ${item?.date || new Date().toLocaleDateString('en-IN')}`,
    `Diagnosis: ${diagnosis}`,
    `Symptoms: ${symptomLine}`,
  ].join('\n');
}

export default function RecordsPage() {
  const [sub, setSub] = useState('history');
  const [uploading, setUploading] = useState(false);
  const [labReportName, setLabReportName] = useState('');
  const [actionMessage, setActionMessage] = useState('');
  const [diagnosisPreview, setDiagnosisPreview] = useState(null);
  const [prescriptionPreview, setPrescriptionPreview] = useState(null);
  const [shareTarget, setShareTarget] = useState(null);
  const [dischargePreview, setDischargePreview] = useState(null);
  const { data, updateData } = usePatientData();
  const { records, prescriptions, labReports } = data;

  const dischargeSummaries = data.dischargeSummaries ?? [];

  const showMessage = (message) => {
    setActionMessage(message);
    setTimeout(() => setActionMessage(''), 2200);
  };

  const handleUpload = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setUploading(true);
    try {
      const documentId = await saveLocalDocument(file, file.name);
      updateData((current) => ({
        ...current,
        labReports: [
          {
            id: documentId,
            name: labReportName.trim() || file.name,
            date: new Date().toLocaleDateString('en-IN'),
            file: file.name,
            documentId,
            status: 'completed',
          },
          ...current.labReports,
        ],
      }));
      setLabReportName('');
      showMessage('Lab report saved in this browser.');
    } catch (error) {
      showMessage(error.message || 'Could not save this report.');
    } finally {
      setUploading(false);
    }
  };

  const openPreview = async (type, item) => {
    if (type === 'prescription' && !item.documentId && !item.fileUrl) {
      const visit = records.find((record) => record.id === item.recordId) ||
        records.find((record) => record.date === item.date && record.doctor === item.doctor);
      setPrescriptionPreview({
        date: item.date,
        doctor: item.doctor,
        diagnosis: visit?.diagnosis || item.diagnosis || 'Not recorded',
        symptoms: visit?.symptoms || 'Not recorded',
        medicines: (visit?.medicines || item.medicine || '').split(',').filter(Boolean).map((name) => ({
          brandGeneric: name.trim(),
          dosage: 'See original prescription',
          frequency: 'See original prescription',
          duration: 'See original prescription',
          foodTiming: 'See original prescription',
        })),
        source: item,
      });
      return;
    }
    try {
      await previewLocalDocument(item);
    } catch (error) {
      showMessage(error.message);
    }
  };

  const downloadFile = async (item) => {
    try {
      await downloadLocalDocument(item, item.file);
      showMessage('Download started.');
    } catch (error) {
      showMessage(error.message);
    }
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
    downloadClinicalReportPdf({
      fileName: `diagnosis-${record.id}.pdf`,
      title: 'Diagnosis Report',
      lines: payload,
      patientName: data.patient?.name || 'Patient',
      doctorName: `Dr. ${record.doctor || 'MESYS Doctor'}`,
      reportDate: record.date,
    });
    showMessage('Diagnosis report downloaded.');
  };

  const openShareModal = (item) => {
    if (!item) return;
    setShareTarget(item);
  };

  const sharePrescription = (channel, item) => {
    if (!item) return;

    const linkedRecord =
      records.find((entry) => entry.id === item.recordId) ||
      records.find((entry) => entry.date === item.date && entry.doctor === item.doctor);

    const payload = formatSharePayload(data.patient?.name || 'Patient', item, linkedRecord);
    const encodedPayload = encodeURIComponent(payload);

    if (channel === 'whatsapp') {
      window.open(`https://wa.me/?text=${encodedPayload}`, '_blank', 'noopener,noreferrer');
      showMessage('WhatsApp share opened.');
    } else {
      window.location.href = `sms:?&body=${encodedPayload}`;
      showMessage('SMS share opened.');
    }

    setShareTarget(null);
  };

  const viewDischargeSummary = (summary) => {
    setDischargePreview(summary);
  };

  const downloadDischargeSummary = (summary) => {
    const payload = [
      'Discharge Summary',
      `Patient: ${data.patient?.name || 'Patient'}`,
      `Diagnosis: ${summary.diagnosis}`,
      `Admission Date: ${summary.admissionDate}`,
      `Discharge Date: ${summary.dischargeDate}`,
      `Doctor: Dr. ${summary.doctor}`,
      `Condition at Discharge: ${summary.conditionAtDischarge}`,
      `Advice: ${summary.dischargeAdvice}`,
      `Follow-up: ${summary.followUp}`,
      `Warning Signs: ${summary.warningSigns}`,
    ];

    downloadClinicalReportPdf({
      fileName: `discharge-summary-${summary.id}.pdf`,
      title: 'Discharge Summary',
      lines: payload,
      patientName: data.patient?.name || 'Patient',
      doctorName: `Dr. ${summary.doctor || 'MESYS Doctor'}`,
      reportDate: summary.dischargeDate,
    });
    showMessage('Discharge summary downloaded.');
  };

  return (
    <div className="page">
      <div className="page-hero">
        <div className="page-hero-content">

          <h1>Medical Records</h1>
          <p>Review and download sample documents stored in this browser.</p>
        </div>
      </div>

      <div className="sub-tabs-premium">
        {[
          { id: 'history', label: 'Diagnosis History', icon: 'Dx' },
          { id: 'prescriptions', label: 'Prescriptions', icon: 'Rx' },
          { id: 'labs', label: 'Lab Reports', icon: 'Lab' },
          { id: 'discharge', label: 'Discharge', icon: 'DS' },
        ].map((tab) => (
          <button
            key={tab.id}
            className={`sub-tab-premium${sub === tab.id ? ' active' : ''}`}
            onClick={() => setSub(tab.id)}
          >
            <span className="tab-icon" aria-hidden="true">{tab.icon}</span>
            {tab.label}
          </button>
        ))}
      </div>

      {actionMessage ? <div className="alert-strip alert-info">{actionMessage}</div> : null}

      {sub === 'history' && (
        <div className="records-grid-premium">
          {records.length === 0 ? (
            <div className="empty-state-modern">
              <div className="empty-icon">No data</div>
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
                  {record.severity === 'mild' ? 'Mild' : record.severity === 'moderate' ? 'Moderate' : 'Severe'}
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

      {sub === 'prescriptions' && (
        <div className="prescriptions-section-modern">
          <div style={{ marginBottom: '20px' }}>
            <h2 className="section-title-modern">Your Prescriptions</h2>
            <p className="section-description-modern">All prescriptions uploaded by your doctors</p>
          </div>

          {prescriptions.length === 0 ? (
            <div className="empty-state-modern">
              <div className="empty-icon">No data</div>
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
                    <span className="badge-success">Active</span>
                  </div>

                  {item.diagnosis && <p className="prescription-notes">{item.diagnosis}</p>}
                  {item.notes && item.notes !== item.diagnosis && <p className="prescription-notes">{item.notes}</p>}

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
                      onClick={() => downloadFile(item)}
                      title="Download prescription"
                    >
                      <Download size={14} /> Download
                    </button>
                    <button
                      className="btn-action patient-enh-send-btn"
                      onClick={() => openShareModal(item)}
                      title="Send via WhatsApp/SMS"
                    >
                      <Send size={14} /> Send
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {sub === 'labs' && (
        <div className="labs-section-modern">
          <div className="upload-zone-modern">
            <div className={`upload-content${uploading ? ' uploading' : ''}`}>
              <Upload size={38} className="upload-icon-modern" />
              <h3 className="upload-title">Upload Lab Report</h3>
              <p className="upload-subtitle">Save a sample report in this browser.</p>
              <p className="upload-hint">PDF, JPG, PNG, or DICOM up to 50 MB</p>

              <div className="upload-name-field">
                <label className="upload-name-label" htmlFor="lab-report-name">
                  Report Name
                </label>
                <input
                  id="lab-report-name"
                  type="text"
                  className="upload-name-input"
                  placeholder="Enter custom report name"
                  value={labReportName}
                  onChange={(event) => setLabReportName(event.target.value)}
                />
              </div>

              <label className="field-label">
                Choose lab report
                <input type="file" accept={DOCUMENT_ACCEPT} onChange={handleUpload} disabled={uploading} />
              </label>
            </div>
          </div>

          {labReports.length > 0 && (
            <>
              <h3 className="reports-title-modern" style={{ marginTop: '32px', marginBottom: '16px' }}>
                Your Lab Reports
              </h3>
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
                        onClick={() => downloadFile(item)}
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

      {sub === 'discharge' && (
        <div className="patient-discharge-grid">
          {dischargeSummaries.length ? (
            dischargeSummaries.map((summary) => (
              <article key={summary.id} className="patient-discharge-card">
                <div className="patient-discharge-card__head">
                  <div>
                    <h4>{summary.diagnosis}</h4>
                    <p>Admission: {summary.admissionDate} · Discharge: {summary.dischargeDate}</p>
                  </div>
                  <span className="badge badge-green">Ready</span>
                </div>

                <div className="patient-discharge-body">
                  <div className="patient-discharge-line">
                    <span className="patient-discharge-label">Doctor</span>
                    <strong className="patient-discharge-value">Dr. {summary.doctor}</strong>
                  </div>
                  <div className="patient-discharge-line">
                    <span className="patient-discharge-label">Condition</span>
                    <strong className="patient-discharge-value">{summary.conditionAtDischarge}</strong>
                  </div>
                  <div className="patient-discharge-line">
                    <span className="patient-discharge-label">Advice</span>
                    <p className="patient-discharge-advice">{summary.dischargeAdvice}</p>
                  </div>
                </div>

                <div className="patient-discharge-actions">
                  <button className="btn-modern btn-secondary" onClick={() => viewDischargeSummary(summary)}>
                    <Eye size={14} /> View
                  </button>
                  <button className="btn-modern btn-primary" onClick={() => downloadDischargeSummary(summary)}>
                    <Download size={14} /> Download
                  </button>
                </div>
              </article>
            ))
          ) : (
            <div className="empty-state-modern">
              <div className="empty-icon">No data</div>
              <p className="empty-title">No discharge summaries yet</p>
              <p className="empty-text">Discharge summaries will appear after inpatient care.</p>
            </div>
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
              <div className="patient-enh-preview-actions">
                <button
                  className="btn btn-secondary btn-sm"
                  onClick={() => openShareModal(prescriptionPreview.source || { doctor: prescriptionPreview.doctor, date: prescriptionPreview.date })}
                >
                  <MessageCircle size={13} /> Send
                </button>
                <button className="btn btn-outline btn-sm" onClick={() => setPrescriptionPreview(null)}>
                  Close
                </button>
              </div>
            </div>

            <div className="prescription-sheet">
              <div className="prescription-sheet__header">
                <h4>City Life Multi-Specialty Hospital</h4>
                <p>123 Health Avenue, Bhubaneswar, Odisha | +91-90000-00000</p>
                <p>Reg. No: CLMSH/REG/2026/001</p>
              </div>

              <div className="prescription-sheet__meta">
                <div>
                  <strong>Name:</strong> {data.patient?.name || 'Patient'}
                </div>
                <div>
                  <strong>Age/Gender:</strong> {data.patient?.age || '-'} / {data.patient?.gender || '-'}
                </div>
                <div>
                  <strong>Date:</strong> {prescriptionPreview.date}
                </div>
                <div>
                  <strong>Weight:</strong> {data.vitalsHistory?.[0]?.weight || '-'} kg
                </div>
              </div>

              <div className="prescription-sheet__section">
                <div>
                  <strong>Chief Complaint:</strong> {prescriptionPreview.symptoms}
                </div>
                <div>
                  <strong>Diagnosis:</strong> {prescriptionPreview.diagnosis}
                </div>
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
                <div>
                  <strong>Patient Instructions:</strong>
                </div>
                {prescriptionPreview.medicines.map((med, index) => (
                  <div key={`inst-${index}`} className="prescription-inst-row">
                    <strong>{med.foodTiming}:</strong> {med.brandGeneric}
                  </div>
                ))}
                <div className="prescription-inst-row">
                  <strong>Red Flag:</strong> Stop medicine and call doctor if rash, breathing issue, or severe vomiting appears.
                </div>
              </div>

              <div className="prescription-sheet__footer">
                <span>Digital Signature: Dr. {prescriptionPreview.doctor}</span>
                <span>Hospital Stamp Area</span>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {dischargePreview ? (
        <div className="records-preview-overlay" onClick={() => setDischargePreview(null)}>
          <div className="records-preview-card" onClick={(event) => event.stopPropagation()}>
            <div className="records-preview-head">
              <h3>Discharge Summary Preview</h3>
              <button className="btn btn-outline btn-sm" onClick={() => setDischargePreview(null)}>
                Close
              </button>
            </div>

            <div className="records-preview-grid">
              <div className="records-preview-item">
                <span className="records-preview-label">Diagnosis</span>
                <strong>{dischargePreview.diagnosis}</strong>
              </div>
              <div className="records-preview-item">
                <span className="records-preview-label">Doctor</span>
                <strong>Dr. {dischargePreview.doctor}</strong>
              </div>
              <div className="records-preview-item">
                <span className="records-preview-label">Admission</span>
                <strong>{dischargePreview.admissionDate}</strong>
              </div>
              <div className="records-preview-item">
                <span className="records-preview-label">Discharge</span>
                <strong>{dischargePreview.dischargeDate}</strong>
              </div>
            </div>

            <div className="records-preview-section">
              <div className="records-preview-title">Condition at Discharge</div>
              <p>{dischargePreview.conditionAtDischarge}</p>
            </div>

            <div className="records-preview-section">
              <div className="records-preview-title">Discharge Advice</div>
              <p>{dischargePreview.dischargeAdvice}</p>
            </div>

            <div className="records-preview-section">
              <div className="records-preview-title">Follow-up</div>
              <p>{dischargePreview.followUp}</p>
            </div>

            <div className="records-preview-section">
              <div className="records-preview-title">Warning Signs</div>
              <p>{dischargePreview.warningSigns}</p>
            </div>
          </div>
        </div>
      ) : null}

      {shareTarget ? (
        <div className="records-preview-overlay" onClick={() => setShareTarget(null)}>
          <div className="records-preview-card patient-share-modal" onClick={(event) => event.stopPropagation()}>
            <div className="records-preview-head">
              <h3>Send Prescription</h3>
              <button className="btn btn-outline btn-sm patient-share-modal__close" onClick={() => setShareTarget(null)}>
                Close
              </button>
            </div>

            <p className="patient-share-modal__text">
              Share this prescription with caregiver or family for medicine pickup support.
            </p>

            <div className="patient-share-modal__actions">
              <button className="btn btn-primary patient-share-modal__action" onClick={() => sharePrescription('whatsapp', shareTarget)}>
                WhatsApp
              </button>
              <button className="btn btn-secondary patient-share-modal__action" onClick={() => sharePrescription('sms', shareTarget)}>
                SMS
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

