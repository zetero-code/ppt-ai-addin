import React from 'react';

interface ButtonProps {
  label: string;
  onClick: () => void;
  loading?: boolean;
  disabled?: boolean;
  variant?: 'primary' | 'secondary' | 'danger';
  small?: boolean;
}

export function Button({ label, onClick, loading, disabled, variant = 'primary', small }: ButtonProps) {
  const baseStyle: React.CSSProperties = {
    padding: small ? '4px 12px' : '8px 16px',
    border: 'none',
    borderRadius: '4px',
    cursor: disabled || loading ? 'not-allowed' : 'pointer',
    fontSize: small ? 12 : 14,
    fontWeight: 600,
    opacity: disabled || loading ? 0.6 : 1,
    display: 'inline-flex',
    alignItems: 'center',
    gap: 6,
  };

  const variants: Record<string, React.CSSProperties> = {
    primary: { background: '#0078D4', color: '#fff' },
    secondary: { background: '#E1E1E1', color: '#333' },
    danger: { background: '#D32F2F', color: '#fff' },
  };

  return (
    <button
      style={{ ...baseStyle, ...variants[variant] }}
      onClick={onClick}
      disabled={disabled || loading}
    >
      {loading && <Spinner size={small ? 12 : 14} />}
      {label}
    </button>
  );
}

export function Spinner({ size = 16 }: { size?: number }) {
  return (
    <span
      style={{
        display: 'inline-block',
        width: size,
        height: size,
        border: `2px solid #ccc`,
        borderTopColor: '#0078D4',
        borderRadius: '50%',
        animation: 'spin 0.6s linear infinite',
      }}
    />
  );
}

interface AlertProps {
  type: 'info' | 'error' | 'success' | 'warning';
  message: string;
  action?: { label: string; onClick: () => void };
}

export function Alert({ type, message, action }: AlertProps) {
  const colors: Record<string, React.CSSProperties> = {
    info: { background: '#E8F0FE', color: '#1A73E8', borderColor: '#1A73E8' },
    error: { background: '#FDE7E7', color: '#D32F2F', borderColor: '#D32F2F' },
    success: { background: '#E8F5E9', color: '#2E7D32', borderColor: '#2E7D32' },
    warning: { background: '#FFF3E0', color: '#E65100', borderColor: '#E65100' },
  };

  return (
    <div style={{
      padding: '8px 12px',
      borderRadius: '4px',
      fontSize: 13,
      border: '1px solid',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 8,
      ...colors[type],
    }}>
      <span>{message}</span>
      {action && (
        <button
          onClick={action.onClick}
          style={{
            background: 'transparent',
            border: 'none',
            color: 'inherit',
            cursor: 'pointer',
            textDecoration: 'underline',
            fontSize: 12,
            fontWeight: 600,
          }}
        >
          {action.label}
        </button>
      )}
    </div>
  );
}

interface ModalProps {
  title: string;
  open: boolean;
  onClose: () => void;
  children: React.ReactNode;
}

export function Modal({ title, open, onClose, children }: ModalProps) {
  if (!open) return null;

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: 'rgba(0,0,0,0.4)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000,
    }}>
      <div style={{
        background: '#fff',
        borderRadius: '8px',
        padding: '16px 20px',
        minWidth: 280,
        maxWidth: '90%',
        maxHeight: '80%',
        overflow: 'auto',
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <span style={{ fontWeight: 600, fontSize: 15 }}>{title}</span>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 18 }}>×</button>
        </div>
        {children}
      </div>
    </div>
  );
}
