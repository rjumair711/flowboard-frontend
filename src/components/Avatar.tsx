interface AvatarProps {
  name: string;
  size?: 'sm' | 'md';
}

const COLOR_PAIRS: [string, string][] = [
  ['#6366F1', '#1e1e2e'],
  ['#F59E0B', '#1e1a0a'],
  ['#22C55E', '#0a1e10'],
  ['#EF4444', '#1e0a0a'],
  ['#06B6D4', '#0a1a1e'],
  ['#EC4899', '#1e0a15'],
];

function getColorPair(name: string): [string, string] {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return COLOR_PAIRS[Math.abs(hash) % COLOR_PAIRS.length];
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export default function Avatar({ name, size = 'sm' }: AvatarProps) {
  const [fg, bg] = getColorPair(name);
  const initials = getInitials(name);
  const dim = size === 'sm' ? 26 : 32;
  const fontSize = size === 'sm' ? '10px' : '12px';

  return (
    <div
      title={name}
      style={{
        width: dim,
        height: dim,
        borderRadius: '50%',
        background: bg,
        border: `1.5px solid ${fg}40`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: 'var(--font-mono)',
        fontSize,
        fontWeight: 500,
        color: fg,
        flexShrink: 0,
        letterSpacing: '0.02em',
      }}
    >
      {initials}
    </div>
  );
}
