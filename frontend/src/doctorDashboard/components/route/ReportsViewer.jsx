export default function ReportsViewer({ reports, onView, onPreview }) {
  return (
    <section className="doctor-list">
      {reports.map((report) => (
        <article key={report.id} className="doctor-list-item">
          <div>
            <div className="doctor-list-item__title">{report.name}</div>
            <div className="doctor-list-item__meta">Type: {report.type}</div>
          </div>
          <div className="doctor-list-item__actions">
            <button className="btn btn-outline" onClick={() => onView?.(report)}>
              View
            </button>
            <button className="btn btn-primary" onClick={() => onPreview?.(report)}>
              Preview
            </button>
          </div>
        </article>
      ))}
    </section>
  );
}
