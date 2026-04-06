import { Link } from 'react-router-dom';
import { Pill, Sun, SunMedium, Moon } from 'lucide-react';
import PageHero from '../components/common/PageHero';

export default function PrescriptionsPage() {
  return (
    <div>
      <PageHero
        title="Prescriptions"
        subtitle="Your medicines, explained simply in your language"
      />

      <section className="page-section">
        <div className="page-container">
          <article className="info-card info-card--blue">
            <h3>Our AI chatbot can explain any medicine</h3>
            <Link to="/chatbot" className="btn btn--small">
              Ask Chatbot
            </Link>
          </article>
        </div>
      </section>

      <section className="page-section">
        <div className="page-container">
          <article className="card medicine-template">
            <div className="medicine-title-row">
              <div className="feature-icon">
                <Pill size={24} />
              </div>
              <div>
                <h3>Medicine Name Placeholder</h3>
              </div>
            </div>
            <p>
              <strong>What it treats:</strong> Condition placeholder
            </p>

            <div className="timing-slots">
              <div className="timing-slot is-active">
                <Sun size={18} />
                <span>Morning</span>
              </div>
              <div className="timing-slot">
                <SunMedium size={18} />
                <span>Afternoon</span>
              </div>
              <div className="timing-slot is-active">
                <Moon size={18} />
                <span>Night</span>
              </div>
            </div>

            <p>
              <strong>Instruction:</strong> With food / Without food
            </p>
            <button type="button" className="btn btn--small">
              Ask AI about this medicine
            </button>
          </article>
        </div>
      </section>

      <section className="page-section soft-blue">
        <div className="page-container">
          <h2>Timing Visual Guide</h2>
          <div className="guide-grid">
            <div className="guide-item">
              <span className="dot dot--blue" />
              <p>Blue slot = take it</p>
            </div>
            <div className="guide-item">
              <span className="dot dot--grey" />
              <p>Grey slot = skip</p>
            </div>
            <div className="guide-item">
              <Sun size={18} />
              <p>Sun/Moon icons represent dose timing</p>
            </div>
          </div>
        </div>
      </section>

      <section className="page-section">
        <div className="page-container">
          <article className="card">
            <h3>Never miss a dose</h3>
            <p>
              Reminder notifications help you take medicines on time and complete your full course.
            </p>
          </article>
        </div>
      </section>
    </div>
  );
}
