export default function MesysLogo({ size = 'md', className = '' }) {
  return (
    <div className={`mesys-logo mesys-logo--${size} ${className}`.trim()}>
      <img
        src="/logo.png"
        alt="MESYS Health"
        className="logo-img"
        loading="eager"
        decoding="async"
      />
    </div>
  );
}
