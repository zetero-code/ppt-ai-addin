import React from 'react';

interface StatusBarProps {
  slideInfo: string;
  error?: string | null;
}

export function StatusBar({ slideInfo, error }: StatusBarProps) {
  return (
    <div style={{
      padding: '4px 12px',
      background: error ? '#FDE7E7' : '#F3F3F3',
      borderTop: '1px solid #E1E1E1',
      fontSize: 11,
      color: error ? '#D32F2F' : '#888',
      display: 'flex',
      justifyContent: 'space-between',
      overflow: 'hidden',
      whiteSpace: 'nowrap',
    }}>
      <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>
        {error || slideInfo}
      </span>
    </div>
  );
}
