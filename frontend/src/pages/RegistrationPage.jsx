import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import MesysLogo from '../components/common/MesysLogo';
import { updateHealthData } from '../shared/healthStore';
import { selectDemoPatient } from '../shared/demoPatientSession';

export default function RegistrationPage() {
  const [error, setError] = useState('');
  const navigate = useNavigate();

  function register(event) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const name = fields.get('name').trim().replace(/\s+/g, ' ');
    const city = fields.get('city').trim();
    if (!name || !city) {
      setError('Enter a sample name and town or village.');
      return;
    }

    const id = crypto.randomUUID();
    const profile = {
      id,
      demoRegistered: true,
      patient: {
        id,
        name,
        city,
        age: Number(fields.get('age')),
        phone: fields.get('phone').trim() || 'Not entered',
        gender: 'Not entered',
        blood: 'Unknown',
        abhaId: '',
        allergies: { drugAllergies: [], foodAllergies: [], severity: 'Not recorded' },
        insurance: { provider: 'Not recorded', policyNumber: '', coverageDetails: '', claimStatus: 'Not recorded' },
        consent: { dataSharingConsentStatus: 'Not recorded', shared_with: [] },
        medicalHistory: fields.get('medicalHistory').trim(),
      },
      patientLocation: city,
      records: [],
      vitalsHistory: [],
      appointments: [],
      prescriptions: [],
      labReports: [],
      imagingReports: [],
      dischargeSummaries: [],
    };

    updateHealthData((current) => ({
      ...current,
      patientProfiles: [...current.patientProfiles, profile],
    }));
    selectDemoPatient(id);
    navigate('/patient');
  }

  return (
    <div>
      <section className="register-hero">
        <div className="page-container register-hero__inner">
          <MesysLogo size="lg" />
          <h1>New Patient Registration</h1>
        </div>
      </section>

      <section className="page-section">
        <div className="page-container">
          <form className="register-form card-gradient" onSubmit={register}>
            <p className="form-note">Use fictional details. This demo profile is saved in this browser.</p>
            <div className="form-grid">
              <label className="field-label">
                Patient name
                <input name="name" className="field-input" required maxLength={100} />
              </label>
              <label className="field-label">
                Town or village
                <input name="city" className="field-input" required maxLength={100} />
              </label>
              <label className="field-label">
                Age
                <input name="age" type="number" className="field-input" required min="0" max="120" />
              </label>
              <label className="field-label">
                Sample phone number
                <input name="phone" type="tel" className="field-input" maxLength={24} />
              </label>
              <label className="field-label field-label--full">
                Previous medical history
                <textarea name="medicalHistory" className="field-input" rows="4" maxLength={2000} />
              </label>
            </div>
            {error ? <p role="alert">{error}</p> : null}
            <button type="submit" className="btn btn--full">Create demo profile</button>
            <Link to="/">Back to portal</Link>
          </form>
        </div>
      </section>
    </div>
  );
}
