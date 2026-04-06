const tabs = ['Overview', 'Vitals', 'Reports', 'Prescriptions', 'History', 'Consultation'];

export default function PatientTabs({ activeTab, onChange }) {
  return (
    <div className="doctor-tabs">
      {tabs.map((tab) => (
        <button
          key={tab}
          className={`doctor-tab ${activeTab === tab ? 'active' : ''}`}
          onClick={() => onChange(tab)}
        >
          {tab}
        </button>
      ))}
    </div>
  );
}
