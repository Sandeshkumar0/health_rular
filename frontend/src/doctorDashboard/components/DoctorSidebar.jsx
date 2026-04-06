function ItemButton({ item, active, onClick }) {
  return (
    <button className={`doctor-sidebar__item ${active === item.id ? 'is-active' : ''}`} onClick={() => onClick(item.id)}>
      <span>{item.label}</span>
      {item.badge ? <span className={`doctor-sidebar__badge ${item.danger ? 'is-danger' : ''}`}>{item.badge}</span> : null}
    </button>
  );
}

export default function DoctorSidebar({ active, setActive, counts = {} }) {
  const mainItems = [
    { id: 'dashboard', label: 'Dashboard' },
    { id: 'appointments', label: 'Appointments', badge: counts.pending ? String(counts.pending) : null },
    { id: 'patients', label: 'Patients' },
  ];

  const toolItems = [
    { id: 'analytics', label: 'Health Trends' },
    { id: 'prescriptions', label: 'Prescriptions' },
    { id: 'reports', label: 'Lab Reports', badge: counts.missingReports ? String(counts.missingReports) : null, danger: true },
  ];

  return (
    <aside className="doctor-sidebar">
      <div className="doctor-sidebar__section">Main</div>
      {mainItems.map((item) => (
        <ItemButton key={item.id} item={item} active={active} onClick={setActive} />
      ))}

      <div className="doctor-sidebar__section">Tools</div>
      {toolItems.map((item) => (
        <ItemButton key={item.id} item={item} active={active} onClick={setActive} />
      ))}
    </aside>
  );
}
