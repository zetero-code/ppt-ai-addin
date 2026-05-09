import React, { useState, useCallback, useEffect } from 'react';
import { Button, Alert } from '../shared';
import { useSettings } from '../../hooks/useSettings';
import { getAllSlidesWithText } from '../../services/office/slideService';
import { generateNotes } from '../../services/ai/provider';
import { copyToClipboard } from '../../utils/clipboard';
import { SlideData } from '../../types';

export function GenerateNotesTab() {
  const { settings, isConfigured } = useSettings();
  const [slides, setSlides] = useState<SlideData[]>([]);
  const [selectedSlides, setSelectedSlides] = useState<Set<number>>(new Set());
  const [style, setStyle] = useState(settings.notesDefaultStyle);
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [notesResult, setNotesResult] = useState<Map<number, string>>(new Map());
  const [error, setError] = useState('');
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);

  const loadSlides = useCallback(async () => {
    setLoading(true);
    try {
      const s = await getAllSlidesWithText();
      setSlides(s);
      setSelectedSlides(new Set(s.map(s => s.index)));
    } catch (err: any) {
      setError('无法加载幻灯片: ' + (err.message || ''));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSlides();
  }, [loadSlides]);

  const toggleSlide = (idx: number) => {
    const next = new Set(selectedSlides);
    if (next.has(idx)) next.delete(idx);
    else next.add(idx);
    setSelectedSlides(next);
  };

  const handleGenerate = useCallback(async () => {
    const targetSlides = slides.filter(s => selectedSlides.has(s.index));
    if (targetSlides.length === 0) {
      setError('请选择至少一张幻灯片');
      return;
    }

    setGenerating(true);
    setError('');
    setNotesResult(new Map());

    const results = new Map<number, string>();

    for (const slide of targetSlides) {
      try {
        const notes = await generateNotes(settings, slide.content, style);
        results.set(slide.index, notes);
        setNotesResult(new Map(results)); // incremental update
      } catch (err: any) {
        results.set(slide.index, `[生成失败: ${err.message}]`);
        setNotesResult(new Map(results));
      }
    }

    setGenerating(false);
  }, [slides, selectedSlides, style, settings]);

  const handleCopy = async (idx: number, text: string) => {
    await copyToClipboard(text);
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(null), 2000);
  };

  const handleCopyAll = async () => {
    const allText = Array.from(notesResult.entries())
      .map(([idx, text]) => {
        const slide = slides.find(s => s.index === idx);
        return `--- 第${idx + 1}页: ${slide?.title || ''} ---\n${text}`;
      })
      .join('\n\n');
    await copyToClipboard(allText);
  };

  if (!isConfigured) {
    return (
      <div style={{ padding: 16 }}>
        <Alert type="warning" message="请先在设置中配置AI接口参数" />
      </div>
    );
  }

  return (
    <div style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 10, height: '100%', overflow: 'hidden' }}>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
        <Button label="加载幻灯片" onClick={loadSlides} loading={loading} variant="secondary" small />
        <select value={style} onChange={(e) => setStyle(e.target.value as any)} style={{ padding: '4px 8px', fontSize: 12, border: '1px solid #ddd', borderRadius: 4 }}>
          <option value="detailed">详细</option>
          <option value="brief">简练</option>
          <option value="bullets">要点</option>
          <option value="story">叙事</option>
        </select>
      </div>

      <div style={{ maxHeight: 150, overflowY: 'auto', border: '1px solid #E1E1E1', borderRadius: 4, fontSize: 12 }}>
        {slides.length === 0 && !loading && (
          <div style={{ padding: 12, color: '#888', textAlign: 'center' }}>点击"加载幻灯片"按钮加载</div>
        )}
        {slides.map((s) => (
          <label key={s.index} style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            padding: '4px 8px',
            cursor: 'pointer',
            borderBottom: '1px solid #F0F0F0',
          }}>
            <input type="checkbox" checked={selectedSlides.has(s.index)} onChange={() => toggleSlide(s.index)} />
            <span style={{ color: '#0078D4', fontWeight: 600 }}>第{s.index + 1}页</span>
            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{s.title}</span>
          </label>
        ))}
      </div>

      <Button label={generating ? 'AI生成中...' : '生成备注'} onClick={handleGenerate} loading={generating} />

      {error && <Alert type="error" message={error} />}

      {notesResult.size > 0 && (
        <>
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <Button label="复制全部备注" onClick={handleCopyAll} variant="secondary" small />
          </div>
          <div style={{ flex: 1, overflowY: 'auto', fontSize: 12, border: '1px solid #E1E1E1', borderRadius: 4, padding: 8 }}>
            {Array.from(notesResult.entries()).map(([idx, text]) => {
              const slide = slides.find(s => s.index === idx);
              return (
                <div key={idx} style={{ marginBottom: 12, padding: 8, background: '#FAFAFA', borderRadius: 4 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                    <span style={{ fontWeight: 600, color: '#0078D4' }}>第{idx + 1}页: {slide?.title}</span>
                    <Button
                      label={copiedIdx === idx ? '已复制' : '复制'}
                      onClick={() => handleCopy(idx, text)}
                      variant="secondary"
                      small
                    />
                  </div>
                  <div style={{ whiteSpace: 'pre-wrap', lineHeight: 1.5, color: '#333' }}>{text}</div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
