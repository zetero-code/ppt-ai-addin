import React from 'react';

interface TabBarProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

const TABS = [
  { id: 'edit', label: '智能修改' },
  { id: 'notes', label: '演讲备注' },
  { id: 'slides', label: '生成幻灯片' },
  { id: 'chat', label: 'AI对话' },
  { id: 'settings', label: '设置' },
];

export function TabBar({ activeTab, onTabChange }: TabBarProps) {
  return (
    <div style={{
      display: 'flex',
      borderBottom: '2px solid #E1E1E1',
      background: '#FAFAFA',
    }}>
      {TABS.map((tab) => (
        <button
          key={tab.id}
          onClick={() => onTabChange(tab.id)}
          style={{
            padding: '8px 12px',
            border: 'none',
            borderBottom: activeTab === tab.id ? '2px solid #0078D4' : '2px solid transparent',
            background: 'transparent',
            cursor: 'pointer',
            fontSize: 13,
            fontWeight: activeTab === tab.id ? 600 : 400,
            color: activeTab === tab.id ? '#0078D4' : '#666',
            whiteSpace: 'nowrap',
          }}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}
