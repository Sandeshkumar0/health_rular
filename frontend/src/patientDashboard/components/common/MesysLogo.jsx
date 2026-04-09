const SIZE_MAP = {
  icon: { width: 60, height: 40 },
  sm: { width: 180, height: 58 },
  md: { width: 240, height: 76 },
  lg: { width: 280, height: 90 },
};

export default function MesysLogo({ size = 'md', className = '' }) {
  const normalizedSize = SIZE_MAP[size] ? size : 'md';
  const dimensions = SIZE_MAP[normalizedSize];

  return (
    <div
      className={className}
      style={{
        width: dimensions.width,
        height: dimensions.height,
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
      }}
    >
      <img
        src="/logo.png"
        alt="MESYS Health"
        className="logo-img"
        style={{
          filter: 'drop-shadow(0 4px 10px rgba(18, 56, 118, 0.22))'
        }}
      />
    </div>
  );
}
