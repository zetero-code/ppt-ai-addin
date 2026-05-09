import React, { useState, useCallback } from 'react';
import { Button, Alert } from '../shared';
import { useSelectedText } from '../../hooks/useSelectedText';
import { useSettings } from '../../hooks/useSettings';
import { smartEditSlide, optimizeText } from '../../services/ai/provider';
import { getCurrentSlideContext } from '../../services/office/contextService';
import { replaceSlideContent } from '../../services/office/slideService';
import { settingsService } from '../../services/settings/SettingsService';

export function SmartEditTab() {
  const { text, setText, loading: loadingText, refresh, insert } = useSelectedText();
  const { settings, isConfigured } = useSettings();
  const [instruction, setInstruction] = useState('');
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [mode, setMode] = useState<'targeted' | 'optimize'>('targeted');
  const [optimizeMode, setOptimizeMode] = useState('concise');
  const [pageEditMode, setPageEditMode] = useState(false);
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  const [applyLoading, setApplyLoading] = useState(false);
  const [applied, setApplied] = useState(false);

  const handleSmartEdit = useCallback(async () => {
    if (!instruction.trim()) return;
    setLoading(true);
    setError('');
    setResult('');

    try {
      if (mode === 'optimize') {
        const sourceText = text.trim() || '请先选中幻灯片中的文字';
        const r = await optimizeText(settings, sourceText, optimizeMode);
        setResult(r);
      } else if (pageEditMode) {
        const ctx = await getCurrentSlideContext();
        if (!ctx || !ctx.text.trim()) {
          setError('无法获取当前幻灯片内容，请确保有选中幻灯片');
          return;
        }
        setCurrentSlideIndex(ctx.index);
        const r = await smartEditSlide(settings, ctx.index, ctx.text, instruction);
        setResult(`【标题】${r.title}\n\n【正文】${r.body}`);
      } else {
        const sourceText = text.trim();
        if (!sourceText) {
          setError('请先在幻灯片中选中要修改的文字，或在下方输入框中输入文字');
          return;
        }
        const r = await smartEditSlide(settings, 0, sourceText, instruction);
        setResult(`【标题】${r.title}\n\n【正文】${r.body}`);
      }
    } catch (err: any) {
      setError(err.message || '操作失败');
    } finally {
      setLoading(false);
    }
  }, [instruction, mode, optimizeMode, pageEditMode, text, settings]);

  const handleInsertResult = useCallback(async () => {
    if (mode === 'targeted' && !pageEditMode && text.trim()) {
      // Extract body from result for insertion
      const bodyMatch = result.match(/【正文】([\s\S]*)/);
      const insertText = bodyMatch ? bodyMatch[1].trim() : result;
      await insert(insertText);
    }
  }, [result, text, insert, mode, pageEditMode]);

  const handleApplyToSlide = useCallback(async () => {
    setApplyLoading(true);
    setApplied(false);
    try {
      const scheme = settingsService.getColorScheme();
      // Extract title and body from result
      const titleMatch = result.match(/【标题】([\s\S]*?)(?:\n\n【正文】|$)/);
      const bodyMatch = result.match(/【正文】([\s\S]*)/);
      const newTitle = titleMatch ? titleMatch[1].trim() : '';
      const newBody = bodyMatch ? bodyMatch[1].trim() : '';
      await replaceSlideContent(currentSlideIndex, newTitle, newBody, scheme.primary, scheme.titleFont, scheme.bodyFont);
      setApplied(true);
    } catch (err: any) {
      setError('应用失败: ' + (err.message || ''));
    } finally {
      setApplyLoading(false);
    }
  }, [result, currentSlideIndex]);

  if (!isConfigured) {
    return (
      <div style={{ padding: 16 }}>
        <Alert type="warning" message="请先在设置中配置AI接口参数" />
      </div>
    );
  }

  return (
    <div style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 10, height: '100%' }}>
      {/* Mode Selector */}
      <div style={{ display: 'flex', gap: 8, fontSize: 13 }}>
        <label style={{ display: 'flex', alignItems: 'center', gap: 4, cursor: 'pointer' }}>
          <input type="radio" name="editMode" checked={mode === 'targeted'} onChange={() => setMode('targeted')} />
          指定修改
        </label>
        <label style={{ display: 'flex', alignItems: 'center', gap: 4, cursor: 'pointer' }}>
          <input type="radio" name="editMode" checked={mode === 'optimize'} onChange={() => setMode('optimize')} />
          文字润色
        </label>
      </div>

      {mode === 'targeted' && (
        <>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, cursor: 'pointer' }}>
              <input type="checkbox" checked={pageEditMode} onChange={(e) => setPageEditMode(e.target.checked)} />
              整页修改（自动读取当前幻灯片全部内容）
            </label>
          </div>

          {!pageEditMode && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                <span style={{ fontSize: 12, color: '#888' }}>选中文字</span>
                <button onClick={refresh} style={{ background: 'none', border: 'none', color: '#0078D4', cursor: 'pointer', fontSize: 11 }}>
                  {loadingText ? '读取中...' : '刷新'}
                </button>
              </div>
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="选中幻灯片中的文字后点击刷新，或在此直接输入"
                rows={4}
                style={{ width: '100%', resize: 'vertical', fontSize: 12, padding: 6, border: '1px solid #ddd', borderRadius: 4, boxSizing: 'border-box' }}
              />
            </div>
          )}

          <div>
            <span style={{ fontSize: 12, color: '#888' }}>修改指令</span>
            <textarea
              value={instruction}
              onChange={(e) => setInstruction(e.target.value)}
              placeholder={pageEditMode
                ? '如："把标题改成季度营收分析"，"每页增加数据来源说明"，"把正文语气改得更自信"'
                : '如："把这句改成更正式的表述"，"加入数据支撑"，"缩短到一句话"'}
              rows={2}
              style={{ width: '100%', resize: 'vertical', fontSize: 12, padding: 6, border: '1px solid #ddd', borderRadius: 4, marginTop: 2, boxSizing: 'border-box' }}
            />
          </div>
        </>
      )}

      {mode === 'optimize' && (
        <>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
              <span style={{ fontSize: 12, color: '#888' }}>原文</span>
              <button onClick={refresh} style={{ background: 'none', border: 'none', color: '#0078D4', cursor: 'pointer', fontSize: 11 }}>
                {loadingText ? '读取中...' : '从幻灯片刷新'}
              </button>
            </div>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="选中幻灯片中的文字后点击刷新，或在此直接输入"
              rows={4}
              style={{ width: '100%', resize: 'vertical', fontSize: 12, padding: 6, border: '1px solid #ddd', borderRadius: 4, boxSizing: 'border-box' }}
            />
          </div>

          <select
            value={optimizeMode}
            onChange={(e) => setOptimizeMode(e.target.value)}
            style={{ padding: '4px 8px', fontSize: 12, border: '1px solid #ddd', borderRadius: 4 }}
          >
            <option value="concise">精简</option>
            <option value="formal">正式化</option>
            <option value="expand">扩展</option>
            <option value="fixGrammar">修正语法</option>
            <option value="tone">调整语气</option>
          </select>
        </>
      )}

      <Button label={loading ? 'AI处理中...' : (mode === 'optimize' ? '润色' : '执行修改')} onClick={handleSmartEdit} loading={loading} />

      {error && <Alert type="error" message={error} />}

      {result && (
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
            <span style={{ fontSize: 12, color: '#888' }}>修改结果</span>
            <div style={{ display: 'flex', gap: 6 }}>
              <Button label="复制" onClick={() => navigator.clipboard.writeText(result)} variant="secondary" small />
              {pageEditMode ? (
                <Button label={applyLoading ? '应用修改中...' : applied ? '已应用到幻灯片' : '应用到幻灯片'} onClick={handleApplyToSlide} loading={applyLoading} small />
              ) : mode === 'targeted' && text.trim() ? (
                <Button label="插入幻灯片" onClick={handleInsertResult} small />
              ) : null}
            </div>
          </div>
          <textarea
            value={result}
            readOnly
            rows={6}
            style={{ width: '100%', resize: 'vertical', fontSize: 12, padding: 6, border: '1px solid #E1E1E1', borderRadius: 4, background: '#FAFAFA', boxSizing: 'border-box' }}
          />
        </div>
      )}
    </div>
  );
}
