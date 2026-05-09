import React, { useState, useCallback } from 'react';
import { Button, Alert } from '../shared';
import { useSettings, settingsService } from '../../hooks/useSettings';
import { testConnection } from '../../services/ai/provider';
import { COLOR_SCHEMES } from '../../services/settings/SettingsService';

export function SettingsTab() {
  const { settings, save } = useSettings();
  const [endpoint, setEndpoint] = useState(settings.endpoint);
  const [apiKey, setApiKey] = useState(settings.apiKey);
  const [modelName, setModelName] = useState(settings.modelName);
  const [showKey, setShowKey] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ ok: boolean; modelName?: string; error?: string; latencyMs?: number } | null>(null);
  const [saved, setSaved] = useState(false);

  const handleSave = useCallback(() => {
    save({ endpoint, apiKey, modelName });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }, [endpoint, apiKey, modelName, save]);

  const handleTest = useCallback(async () => {
    setTesting(true);
    setTestResult(null);
    try {
      const result = await testConnection({ endpoint, apiKey, modelName });
      setTestResult(result);
    } catch (err: any) {
      setTestResult({ ok: false, error: err.message || '连接测试失败' });
    } finally {
      setTesting(false);
    }
  }, [endpoint, apiKey, modelName]);

  return (
    <div style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 12, height: '100%', overflowY: 'auto' }}>
      {/* API Config */}
      <div>
        <h4 style={{ margin: 0, fontSize: 13, marginBottom: 8 }}>AI 接口配置</h4>

        <div style={{ marginBottom: 8 }}>
          <label style={{ fontSize: 11, color: '#888', marginBottom: 2, display: 'block' }}>API Endpoint URL</label>
          <input type="text" value={endpoint}
            onChange={(e) => setEndpoint(e.target.value)}
            placeholder="https://api.openai.com/v1"
            style={{ width: '100%', padding: '6px 8px', fontSize: 12, border: '1px solid #ddd', borderRadius: 4, boxSizing: 'border-box' }} />
        </div>

        <div style={{ marginBottom: 8 }}>
          <label style={{ fontSize: 11, color: '#888', marginBottom: 2, display: 'block' }}>API Key</label>
          <div style={{ display: 'flex', gap: 4 }}>
            <input type={showKey ? 'text' : 'password'} value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="sk-..."
              style={{ flex: 1, padding: '6px 8px', fontSize: 12, border: '1px solid #ddd', borderRadius: 4, boxSizing: 'border-box' }} />
            <button onClick={() => setShowKey(!showKey)}
              style={{ padding: '4px 8px', fontSize: 11, border: '1px solid #ddd', borderRadius: 4, cursor: 'pointer', background: '#fff' }}>
              {showKey ? '隐藏' : '显示'}
            </button>
          </div>
        </div>

        <div style={{ marginBottom: 8 }}>
          <label style={{ fontSize: 11, color: '#888', marginBottom: 2, display: 'block' }}>模型名称</label>
          <input type="text" value={modelName}
            onChange={(e) => setModelName(e.target.value)}
            placeholder="gpt-4o / deepseek-chat / claude-3-opus"
            style={{ width: '100%', padding: '6px 8px', fontSize: 12, border: '1px solid #ddd', borderRadius: 4, boxSizing: 'border-box' }} />
        </div>

        <div style={{ display: 'flex', gap: 8 }}>
          <Button label={saved ? '已保存' : '保存配置'} onClick={handleSave} />
          <Button label={testing ? '测试中...' : '测试连接'} onClick={handleTest} loading={testing} variant="secondary" />
        </div>

        {testResult && (
          <div style={{ marginTop: 8 }}>
            <Alert
              type={testResult.ok ? 'success' : 'error'}
              message={testResult.ok
                ? `已连接 ${testResult.modelName || modelName}（延迟 ${testResult.latencyMs}ms）`
                : testResult.error || '连接失败'}
            />
          </div>
        )}
      </div>

      {/* Color Scheme */}
      <div>
        <h4 style={{ margin: 0, fontSize: 13, marginBottom: 8 }}>默认配色方案</h4>
        <select
          value={settings.defaultColorScheme}
          onChange={(e) => save({ defaultColorScheme: e.target.value })}
          style={{ width: '100%', padding: '6px 8px', fontSize: 12, border: '1px solid #ddd', borderRadius: 4, boxSizing: 'border-box' }}
        >
          {COLOR_SCHEMES.map((cs) => (
            <option key={cs.name} value={cs.name}>{cs.name}</option>
          ))}
        </select>
        {(() => {
          const cs = COLOR_SCHEMES.find(c => c.name === settings.defaultColorScheme) || COLOR_SCHEMES[0];
          return (
            <div style={{ display: 'flex', gap: 4, alignItems: 'center', marginTop: 6 }}>
              {(['primary', 'secondary', 'accent', 'dark', 'light'] as const).map((k) => (
                <span key={k} title={k} style={{
                  width: 20, height: 20, borderRadius: 3, border: '1px solid #ccc',
                  background: cs[k],
                }} />
              ))}
              <span style={{ fontSize: 11, color: '#888', marginLeft: 4 }}>标题: {cs.titleFont}</span>
            </div>
          );
        })()}
      </div>

      {/* Defaults for other tabs */}
      <div>
        <h4 style={{ margin: 0, fontSize: 13, marginBottom: 8 }}>默认偏好</h4>

        <div style={{ marginBottom: 6 }}>
          <label style={{ fontSize: 11, color: '#888' }}>备注风格</label>
          <select value={settings.notesDefaultStyle} onChange={(e) => save({ notesDefaultStyle: e.target.value as any })}
            style={{ width: '100%', padding: '4px 8px', fontSize: 12, border: '1px solid #ddd', borderRadius: 4, marginTop: 2 }}>
            <option value="detailed">详细</option>
            <option value="brief">简练</option>
            <option value="bullets">要点</option>
            <option value="story">叙事</option>
          </select>
        </div>

        <div>
          <label style={{ fontSize: 11, color: '#888' }}>幻灯片风格</label>
          <select value={settings.slideStyle} onChange={(e) => save({ slideStyle: e.target.value as any })}
            style={{ width: '100%', padding: '4px 8px', fontSize: 12, border: '1px solid #ddd', borderRadius: 4, marginTop: 2 }}>
            <option value="professional">专业商务</option>
            <option value="creative">创意</option>
            <option value="minimal">简约</option>
            <option value="academic">学术</option>
          </select>
        </div>
      </div>

      <div style={{ fontSize: 11, color: '#AAA', borderTop: '1px solid #E1E1E1', paddingTop: 8 }}>
        API Key 仅保存在浏览器本地存储中，不会上传到任何第三方服务器。
      </div>
    </div>
  );
}
