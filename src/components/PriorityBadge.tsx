type Priority = 'low' | 'medium' | 'high';

const CONFIG: Record<Priority, { label: string; color: string; bg: string; dot: string }> = {
  low: {
    label: 'Low',
    color: '#22C55E',
    bg: 'rgba(34,197,94,0.12)',
    dot: '#22C55E',
  },
  medium: {
    label: 'Med',
    color: '#F59E0B',
    bg: 'rgba(245,158,11,0.12)',
    dot: '#F59E0B',
  },
  high: {
    label: 'High',
    color: '#EF4444',
    bg: 'rgba(239,68,68,0.12)',
    dot: '#EF4444',
  },
};

export default function PriorityBadge({ priority }: { priority: Priority }) {
  const { label, color, bg, dot } = CONFIG[priority];
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 4,
        padding: '2px 7px',
        borderRadius: 4,
        background: bg,
        border: `1px solid ${color}30`,
        fontFamily: 'var(--font-mono)',
        fontSize: '10px',
        fontWeight: 500,
        color,
        letterSpacing: '0.04em',
        textTransform: 'uppercase',
      }}
    >
      <span
        style={{
          width: 5,
          height: 5,
          borderRadius: '50%',
          background: dot,
          flexShrink: 0,
        }}
      />
      {label}
    </span>
  );
}
