import { Mic } from 'lucide-react';
import MesysLogo from '../components/common/MesysLogo';

export default function RegistrationPage() {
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
          <form className="register-form card-gradient">
            <div className="form-grid">
              <label className="field-label">
                Username
                <input type="text" className="field-input" placeholder="Enter username" />
              </label>

              <label className="field-label">
                Mobile Number
                <input type="tel" className="field-input" placeholder="Enter mobile number" />
              </label>

              <label className="field-label">
                Age
                <input type="number" className="field-input" placeholder="Enter age" />
              </label>

              <label className="field-label field-label--full">
                Previous Medical History
                <textarea className="field-input" rows="4" placeholder="Share health history..." />
              </label>
            </div>

            <div className="voice-section">
              <button type="button" className="mic-btn mic-btn--pulse" aria-label="Voice input">
                <Mic size={20} />
              </button>
              <div>
                <p className="voice-title">Speak your symptoms</p>
              </div>
              <div className="waveform" aria-hidden="true">
                <span />
                <span />
                <span />
                <span />
                <span />
              </div>
            </div>

            <button type="button" className="btn btn--full">
              Submit Registration
            </button>

            <p className="form-note">
              Voice input is available for elderly patients and users who need assisted form filling.
            </p>
          </form>
        </div>
      </section>
    </div>
  );
}
