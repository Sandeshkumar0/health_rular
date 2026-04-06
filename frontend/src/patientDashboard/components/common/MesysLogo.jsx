const SIZE_MAP = {
  icon: { width: 34, height: 34 },
  sm: { width: 118, height: 38 },
  md: { width: 148, height: 46 },
  lg: { width: 178, height: 56 },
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
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'contain',
          display: 'block',
          filter: 'drop-shadow(0 3px 8px rgba(0, 0, 0, 0.18))',
        }}
      />
    </div>
  );
}
