import React from 'react';

interface HeaderProps {
  title: string;
  modelStatus: 'connected' | 'disconnected' | 'unknown';
  modelName?: string;
}

export function Header({ title, modelStatus, modelName }: HeaderProps) {
  const dotColor = modelStatus === 'connected' ? '#2E7D32' : modelStatus === 'disconnected' ? '#D32F2F' : '#999';

  return (
    <div style={{
      padding: '8px 16px',
      background: '#0078D4',
      color: '#fff',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      fontSize: 14,
      fontWeight: 600,
      userSelect: 'none',
    }}>
      <span>{title}</span>
      <span style={{ fontSize: 11, fontWeight: 400, display: 'flex', alignItems: 'center', gap: 4 }}>
        <span style={{
          width: 8,
          height: 8,
          borderRadius: '50%',
          background: dotColor,
          display: 'inline-block',
        }} />
        {modelName || '未配置'}
      </span>
    </div>
  );
}
