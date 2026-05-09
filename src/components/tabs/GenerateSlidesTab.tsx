import React, { useState, useCallback } from 'react';
import { Button, Alert } from '../shared';
import { useSettings, settingsService } from '../../hooks/useSettings';
import { generateSlideOutline } from '../../services/ai/provider';
import { createSlidesFromOutline } from '../../services/office/slideService';
import { COLOR_SCHEMES } from '../../services/settings/SettingsService';
import { SlideOutline, ColorScheme } from '../../types';

export function GenerateSlidesTab() {
  const { settings, isConfigured } = useSettings();
  const [topic, setTopic] = useState('');
  const [count, setCount] = useState(5);
  const [style, setStyle] = useState(settings.slideStyle);
  const [colorSchemeName, setColorSchemeName] = useState(settings.defaultColorScheme);
  const [loading, setLoading] = useState(false);
  const [inserting, setInserting] = useState(false);
  const [outline, setOutline] = useState<SlideOutline[]>([]);
  const [error, setError] = useState('');
  const [inserted, setInserted] = useState(false);

  const handleGenerate = useCallback(async () => {
    if (!topic.trim()) return;
    setLoading(true);
    setError('');
    setOutline([]);
    setInserted(false);

    try {
      const r = await generateSlideOutline(settings, topic, count, style, colorSchemeName);
      if (r.length === 0) {
        setError('AI未能生成有效大纲，请调整描述后重试');
      } else {
        setOutline(r);
      }
    } catch (err: any) {
      setError(err.message || '生成失败');
    } finally {
      setLoading(false);
    }
  }, [topic, count, style, colorSchemeName, settings]);

  const handleInsert = useCallback(async () => {
    if (outline.length === 0) return;
    setInserting(true);
    setError('');

    try {
      const scheme = COLOR_SCHEMES.find(c => c.name === colorSchemeName) || COLOR_SCHEMES[0];
      await createSlidesFromOutline(outline, scheme.primary, scheme.titleFont, scheme.bodyFont);
      setInserted(true);
    } catch (err: any) {
      setError('插入幻灯片失败: ' + (err.message || ''));
    } finally {
      setInserting(false);
    }
  }, [outline, colorSchemeName]);

  const currentScheme = COLOR_SCHEMES.find(c => c.name === colorSchemeName) || COLOR_SCHEMES[0];

  if (!isConfigured) {
    return (
      <div style={{ padding: 16 }}>
        <Alert type="warning" message="请先在设置中配置AI接口参数" />
      </div>
    );
  }

  return (
    <div style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 10, height: '100%' }}>
      <div>
        <span style={{ fontSize: 12, color: '#888' }}>描述你需要什么样的幻灯片</span>
        <textarea
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          placeholder={'如："制作5张季度业务复盘幻灯片，包括整体业绩概览、产品线分析、市场风险、下季度规划、行动建议"'}
          rows={3}
          style={{ width: '100%', resize: 'vertical', fontSize: 12, padding: 6, border: '1px solid #ddd', borderRadius: 4, marginTop: 2, boxSizing: 'border-box' }}
        />
      </div>

      <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
        <div>
          <label style={{ fontSize: 11, color: '#888' }}>张数</label>
          <input type="number" min={1} max={20} value={count} onChange={(e) => setCount(parseInt(e.target.value) || 5)}
            style={{ width: 48, padding: '4px 6px', fontSize: 12, border: '1px solid #ddd', borderRadius: 4, marginLeft: 4 }} />
        </div>
        <div>
          <label style={{ fontSize: 11, color: '#888' }}>风格</label>
          <select value={style} onChange={(e) => setStyle(e.target.value as any)} style={{ padding: '4px 6px', fontSize: 12, border: '1px solid #ddd', borderRadius: 4, marginLeft: 4 }}>
            <option value="professional">专业商务</option>
            <option value="creative">创意</option>
            <option value="minimal">简约</option>
            <option value="academic">学术</option>
          </select>
        </div>
        <div>
          <label style={{ fontSize: 11, color: '#888' }}>配色</label>
          <select value={colorSchemeName} onChange={(e) => setColorSchemeName(e.target.value)} style={{ padding: '4px 6px', fontSize: 12, border: '1px solid #ddd', borderRadius: 4, marginLeft: 4 }}>
            {COLOR_SCHEMES.map((cs) => (
              <option key={cs.name} value={cs.name}>{cs.name}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Color preview */}
      <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
        <span style={{ fontSize: 11, color: '#888' }}>预览：</span>
        {(['primary', 'secondary', 'accent', 'dark', 'light'] as const).map((k) => (
          <span key={k} title={k} style={{
            width: 16, height: 16, borderRadius: 3, border: '1px solid #ddd',
            background: currentScheme[k],
          }} />
        ))}
        <span style={{ fontSize: 11, color: '#888' }}>{currentScheme.titleFont}</span>
      </div>

      <Button label={loading ? 'AI生成大纲中...' : '生成大纲'} onClick={handleGenerate} loading={loading} disabled={!topic.trim()} />

      {error && <Alert type="error" message={error} />}

      {outline.length > 0 && (
        <>
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <Button label={inserting ? '插入中...' : inserted ? '已插入完成' : '插入全部幻灯片'} onClick={handleInsert} loading={inserting} disabled={inserted} />
          </div>
          <div style={{ flex: 1, overflowY: 'auto', border: '1px solid #E1E1E1', borderRadius: 4, padding: 8, fontSize: 12 }}>
            {outline.map((item, i) => (
              <div key={i} style={{ marginBottom: 10, padding: 8, background: '#FAFAFA', borderRadius: 4 }}>
                <div style={{ fontWeight: 600, color: currentScheme.primary, marginBottom: 4 }}>
                  第{i + 1}页: {item.title}
                </div>
                {item.bullets.map((b, j) => (
                  <div key={j} style={{ padding: '2px 0 2px 12px', color: '#555' }}>• {b}</div>
                ))}
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
