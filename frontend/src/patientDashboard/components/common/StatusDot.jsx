export default function StatusDot({ type }) {
  if (type === 'normal') {
    return (
      <span className="vital-status vs-normal">
        <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <path d="M4 10.5L8 14.5L16 6.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        Normal
      </span>
    );
  }

  if (type === 'high') {
    return (
      <span className="vital-status vs-high">
        <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <path d="M10 15V5M10 5L6.5 8.5M10 5L13.5 8.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        High
      </span>
    );
  }

  return (
    <span className="vital-status vs-low">
      <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
        <path d="M10 5V15M10 15L6.5 11.5M10 15L13.5 11.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      Low
    </span>
  );
}
