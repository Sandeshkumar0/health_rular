function toneForVital(label, value) {
  if (label === 'Blood Pressure') {
    const [s, d] = String(value).split('/').map((entry) => Number(entry));
    if (s >= 140 || d >= 90) return 'danger';
    return 'normal';
  }
  if (label === 'Temperature') {
    return Number(value) >= 99.5 ? 'warning' : 'normal';
  }
  if (label === 'Heart Rate') {
    return Number(value) >= 95 ? 'warning' : 'normal';
  }
  return 'normal';
}

export default function VitalsCard({ label, value, unit }) {
  const tone = toneForVital(label, value);
  return (
    <article className={`doctor-vital-card--route ${tone}`}>
      <div className="doctor-vital-card__label">{label}</div>
      <div className="doctor-vital-card__value">{value}</div>
      <div className="doctor-vital-card__unit">{unit}</div>
    </article>
  );
}
