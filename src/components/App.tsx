import React, { useState, useEffect } from 'react';
import { useOffice } from '../hooks/useOffice';
import { useSettings } from '../hooks/useSettings';
import { Header } from './Header';
import { TabBar } from './TabBar';
import { StatusBar } from './StatusBar';
import { SmartEditTab } from './tabs/SmartEditTab';
import { GenerateNotesTab } from './tabs/GenerateNotesTab';
import { GenerateSlidesTab } from './tabs/GenerateSlidesTab';
import { AIChatTab } from './tabs/AIChatTab';
import { SettingsTab } from './tabs/SettingsTab';

export function App() {
  const { isReady } = useOffice();
  const { settings, isConfigured } = useSettings();
  const [activeTab, setActiveTab] = useState(settings.lastActiveTab || 'edit');
  const [error, setError] = useState<string | null>(null);
  const [slideInfo, setSlideInfo] = useState('');

  useEffect(() => {
    if (isReady) {
      setSlideInfo('PowerPoint 已连接');
    } else {
      setSlideInfo('等待 PowerPoint...');
    }
  }, [isReady]);

  // Update slide context periodically
  useEffect(() => {
    if (!isReady) return;
    let timer: ReturnType<typeof setInterval>;
    try {
      timer = setInterval(async () => {
        try {
          const ctx = await import('../services/office/contextService')
            .then(m => m.getCurrentSlideContext());
          if (ctx) {
            setSlideInfo(`第${ctx.index + 1}页 — ${ctx.text.slice(0, 40)}...`);
          }
        } catch {
          // ignore
        }
      }, 3000);
    } catch {
      // Office APIs may not be ready
    }
    return () => clearInterval(timer);
  }, [isReady]);

  if (!isReady) {
    return (
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100%',
        color: '#888',
        fontSize: 14,
        flexDirection: 'column',
        gap: 8,
      }}>
        <div style={{ fontSize: 24 }}>PPT AI Assistant</div>
        <div>正在加载 PowerPoint 连接...</div>
      </div>
    );
  }

  const renderTab = () => {
    switch (activeTab) {
      case 'edit': return <SmartEditTab />;
      case 'notes': return <GenerateNotesTab />;
      case 'slides': return <GenerateSlidesTab />;
      case 'chat': return <AIChatTab />;
      case 'settings': return <SettingsTab />;
      default: return <SmartEditTab />;
    }
  };

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      height: '100vh',
      fontFamily: '"Microsoft YaHei", "Segoe UI", system-ui, sans-serif',
      fontSize: 14,
      color: '#333',
      overflow: 'hidden',
    }}>
      <Header
        title="PPT AI Assistant"
        modelStatus={isConfigured ? 'connected' : 'disconnected'}
        modelName={isConfigured ? settings.modelName : undefined}
      />
      <TabBar activeTab={activeTab} onTabChange={(tab) => {
        setActiveTab(tab);
        // Also save as last active tab
        import('../hooks/useSettings').then(m => m.settingsService.save({ lastActiveTab: tab }));
      }} />
      <div style={{ flex: 1, overflow: 'hidden' }}>
        {renderTab()}
      </div>
      <StatusBar slideInfo={slideInfo} error={error} />
    </div>
  );
}
