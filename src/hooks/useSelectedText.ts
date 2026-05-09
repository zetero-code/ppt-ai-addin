import { useState, useEffect, useCallback } from 'react';
import { getSelectedText, insertText } from '../services/office/textService';

export function useSelectedText() {
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const t = await getSelectedText();
      setText(t);
    } catch {
      // silently fail
    } finally {
      setLoading(false);
    }
  }, []);

  const insert = useCallback(async (newText: string) => {
    await insertText(newText);
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { text, setText, loading, refresh, insert };
}
