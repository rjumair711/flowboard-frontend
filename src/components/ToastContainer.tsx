import { CheckCircle, XCircle, Info, X } from 'lucide-react';
import { useToast, ToastType } from '../context/ToastContext';

const ICONS: Record<ToastType, JSX.Element> = {
  success: <CheckCircle size={15} />,
  error: <XCircle size={15} />,
  info: <Info size={15} />,
};

const COLORS: Record<ToastType, { border: string; icon: string }> = {
  success: { border: '#22C55E', icon: '#22C55E' },
  error: { border: '#EF4444', icon: '#EF4444' },
  info: { border: '#6366F1', icon: '#6366F1' },
};

export default function ToastContainer() {
  const { toasts, removeToast } = useToast();

  return (
    <div
      style={{
        position: 'fixed',
        bottom: 24,
        right: 24,
        zIndex: 10000,
        display: 'flex',
        flexDirection: 'column',
        gap: 10,
        pointerEvents: 'none',
      }}
    >
      {toasts.map(toast => {
        const { border, icon } = COLORS[toast.type];
        return (
          <div
            key={toast.id}
            className={toast.exiting ? 'toast-exit' : 'toast-enter'}
            style={{
              pointerEvents: 'all',
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              padding: '10px 14px',
              background: 'var(--bg-elevated)',
              border: `1px solid ${border}40`,
              borderLeft: `3px solid ${border}`,
              borderRadius: 8,
              minWidth: 240,
              maxWidth: 340,
              boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
            }}
          >
            <span style={{ color: icon, flexShrink: 0 }}>{ICONS[toast.type]}</span>
            <span
              style={{
                flex: 1,
                fontSize: 13,
                color: 'var(--text-primary)',
                fontFamily: 'var(--font-body)',
                lineHeight: 1.4,
              }}
            >
              {toast.message}
            </span>
            <button
              onClick={() => removeToast(toast.id)}
              style={{
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                color: 'var(--text-muted)',
                padding: 0,
                display: 'flex',
                alignItems: 'center',
                flexShrink: 0,
              }}
            >
              <X size={13} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
