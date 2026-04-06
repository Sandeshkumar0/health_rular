import { Eye, FileDown, FileImage, FileText, UploadCloud } from 'lucide-react';
import { useState } from 'react';
import { usePatientPortal } from '../context/PatientPortalContext';

const prescriptionInitial = {
  date: new Date().toISOString().slice(0, 10),
  doctorName: '',
  notes: '',
  file: null,
};

const labInitial = {
  reportName: '',
  date: new Date().toISOString().slice(0, 10),
  file: null,
};

function getFileIcon(fileType) {
  if (fileType?.includes('image')) return FileImage;
  return FileText;
}

function openPreview(fileUrl) {
  window.open(fileUrl, '_blank', 'noopener,noreferrer');
}

function downloadFile(fileUrl, fileName) {
  const anchor = document.createElement('a');
  anchor.href = fileUrl;
  anchor.download = fileName;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
}

export default function MedicalRecordsPage() {
  const { oldPrescriptions, labReports, addOldPrescription, addLabReport } = usePatientPortal();

  const [prescriptionForm, setPrescriptionForm] = useState(prescriptionInitial);
  const [labForm, setLabForm] = useState(labInitial);

  const handlePrescriptionSubmit = (event) => {
    event.preventDefault();
    if (!prescriptionForm.file || !prescriptionForm.doctorName) return;

    addOldPrescription(prescriptionForm);
    setPrescriptionForm({ ...prescriptionInitial, date: prescriptionForm.date });
  };

  const handleLabSubmit = (event) => {
    event.preventDefault();
    if (!labForm.file || !labForm.reportName) return;

    addLabReport(labForm);
    setLabForm({ ...labInitial, date: labForm.date });
  };

  return (
    <div className="patient-page page-container">
      <section className="section-head section-head--compact">
        <h1>Medical Records</h1>
        <p>Upload and manage your old prescriptions and lab reports in one place.</p>
      </section>

      <section className="records-layout">
        <article className="panel">
          <div className="card-title-row">
            <UploadCloud size={20} />
            <h2>Old Prescriptions</h2>
          </div>

          <form className="records-form" onSubmit={handlePrescriptionSubmit}>
            <label>
              Date
              <input
                type="date"
                value={prescriptionForm.date}
                onChange={(event) =>
                  setPrescriptionForm((previous) => ({ ...previous, date: event.target.value }))
                }
                required
              />
            </label>
            <label>
              Doctor Name
              <input
                type="text"
                value={prescriptionForm.doctorName}
                placeholder="Dr. Name"
                onChange={(event) =>
                  setPrescriptionForm((previous) => ({ ...previous, doctorName: event.target.value }))
                }
                required
              />
            </label>
            <label>
              Notes (Optional)
              <textarea
                value={prescriptionForm.notes}
                placeholder="Notes"
                onChange={(event) =>
                  setPrescriptionForm((previous) => ({ ...previous, notes: event.target.value }))
                }
              />
            </label>
            <label>
              Upload PDF / Image
              <input
                type="file"
                accept="application/pdf,image/*"
                onChange={(event) =>
                  setPrescriptionForm((previous) => ({ ...previous, file: event.target.files?.[0] ?? null }))
                }
                required
              />
            </label>
            <button type="submit" className="btn btn--full">
              Save Prescription
            </button>
          </form>

          <div className="upload-list">
            {oldPrescriptions.map((item) => {
              const Icon = getFileIcon(item.fileType);
              return (
                <article className="upload-item" key={item.id}>
                  <div className="upload-item__meta">
                    <Icon size={18} />
                    <div>
                      <h3>{item.fileName}</h3>
                      <p>
                        {new Date(item.date).toLocaleDateString()} | {item.doctorName}
                      </p>
                      {item.notes ? <small>{item.notes}</small> : null}
                    </div>
                  </div>
                  <div className="action-row">
                    <button type="button" className="btn btn--ghost" onClick={() => openPreview(item.fileUrl)}>
                      <Eye size={16} />
                      Preview
                    </button>
                    <button
                      type="button"
                      className="btn btn--outline"
                      onClick={() => downloadFile(item.fileUrl, item.fileName)}
                    >
                      <FileDown size={16} />
                      Download
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </article>

        <article className="panel">
          <div className="card-title-row">
            <UploadCloud size={20} />
            <h2>Lab Reports</h2>
          </div>

          <form className="records-form" onSubmit={handleLabSubmit}>
            <label>
              Report Name
              <input
                type="text"
                value={labForm.reportName}
                placeholder="Blood Test / X-Ray"
                onChange={(event) =>
                  setLabForm((previous) => ({ ...previous, reportName: event.target.value }))
                }
                required
              />
            </label>
            <label>
              Date
              <input
                type="date"
                value={labForm.date}
                onChange={(event) => setLabForm((previous) => ({ ...previous, date: event.target.value }))}
                required
              />
            </label>
            <label>
              Upload PDF / Image
              <input
                type="file"
                accept="application/pdf,image/*"
                onChange={(event) => setLabForm((previous) => ({ ...previous, file: event.target.files?.[0] ?? null }))}
                required
              />
            </label>
            <button type="submit" className="btn btn--full">
              Save Lab Report
            </button>
          </form>

          <div className="upload-list">
            {labReports.map((item) => {
              const Icon = getFileIcon(item.fileType);
              return (
                <article className="upload-item" key={item.id}>
                  <div className="upload-item__meta">
                    <Icon size={18} />
                    <div>
                      <h3>{item.reportName}</h3>
                      <p>
                        {new Date(item.date).toLocaleDateString()} | {item.fileName}
                      </p>
                    </div>
                  </div>
                  <div className="action-row">
                    <button type="button" className="btn btn--ghost" onClick={() => openPreview(item.fileUrl)}>
                      <Eye size={16} />
                      Preview
                    </button>
                    <button
                      type="button"
                      className="btn btn--outline"
                      onClick={() => downloadFile(item.fileUrl, item.fileName)}
                    >
                      <FileDown size={16} />
                      Download
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </article>
      </section>
    </div>
  );
}
