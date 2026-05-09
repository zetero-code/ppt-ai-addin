import React, { useState, useCallback, useRef, useEffect } from 'react';
import { Button, Alert } from '../shared';
import { useSettings } from '../../hooks/useSettings';
import { useCurrentSlide } from '../../hooks/useCurrentSlide';
import { chat } from '../../services/ai/provider';
import { ChatMessage } from '../../types';

export function AIChatTab() {
  const { settings, isConfigured } = useSettings();
  const { slide } = useCurrentSlide();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [contextOn, setContextOn] = useState(true);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = useCallback(async () => {
    const text = input.trim();
    if (!text || loading) return;

    const userMsg: ChatMessage = { role: 'user', content: text };
    const updatedMessages = [...messages, userMsg];
    setMessages(updatedMessages);
    setInput('');
    setLoading(true);
    setError('');

    try {
      const ctx = contextOn ? slide?.text || '' : '';
      const reply = await chat(settings, updatedMessages, ctx);
      setMessages([...updatedMessages, { role: 'assistant', content: reply }]);
    } catch (err: any) {
      setError(err.message || '对话失败');
    } finally {
      setLoading(false);
    }
  }, [input, loading, messages, contextOn, slide, settings]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  if (!isConfigured) {
    return (
      <div style={{ padding: 16 }}>
        <Alert type="warning" message="请先在设置中配置AI接口参数" />
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Context indicator */}
      <div style={{
        padding: '4px 12px',
        background: '#F0F7FF',
        fontSize: 11,
        color: '#0078D4',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderBottom: '1px solid #E1E1E1',
      }}>
        <span>{slide ? `当前: 第${slide.index + 1}页 "${slide.text.slice(0, 30)}..."` : '未检测到幻灯片'}</span>
        <label style={{ display: 'flex', alignItems: 'center', gap: 4, cursor: 'pointer' }}>
          <input type="checkbox" checked={contextOn} onChange={(e) => setContextOn(e.target.checked)} />
          注入上下文
        </label>
      </div>

      {/* Messages area */}
      <div style={{ flex: 1, overflowY: 'auto', padding: 12 }}>
        {messages.length === 0 && (
          <div style={{ color: '#AAA', textAlign: 'center', marginTop: 40, fontSize: 13 }}>
            与我讨论你的演示文稿。启用"注入上下文"后我会自动了解当前幻灯片内容。
          </div>
        )}
        {messages.map((msg, i) => (
          <div key={i} style={{
            marginBottom: 10,
            padding: 8,
            borderRadius: 6,
            background: msg.role === 'user' ? '#E8F0FE' : '#F5F5F5',
            fontSize: 12,
            lineHeight: 1.5,
            maxWidth: '95%',
            alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start',
            whiteSpace: 'pre-wrap',
            wordBreak: 'break-word',
          }}>
            <div style={{ fontWeight: 600, fontSize: 10, color: msg.role === 'user' ? '#1A73E8' : '#666', marginBottom: 2 }}>
              {msg.role === 'user' ? '你' : 'AI'}
            </div>
            {msg.content}
          </div>
        ))}
        {loading && (
          <div style={{ color: '#AAA', fontSize: 12, fontStyle: 'italic' }}>AI思考中...</div>
        )}
        <div ref={chatEndRef} />
      </div>

      {error && <Alert type="error" message={error} />}

      {/* Input area */}
      <div style={{ padding: 8, borderTop: '1px solid #E1E1E1' }}>
        <div style={{ display: 'flex', gap: 6 }}>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="输入问题或修改指令，Enter发送，Shift+Enter换行"
            rows={2}
            style={{
              flex: 1,
              resize: 'none',
              fontSize: 12,
              padding: 6,
              border: '1px solid #ddd',
              borderRadius: 4,
              boxSizing: 'border-box',
            }}
          />
          <Button label="发送" onClick={handleSend} loading={loading} disabled={!input.trim()} />
        </div>
      </div>
    </div>
  );
}
