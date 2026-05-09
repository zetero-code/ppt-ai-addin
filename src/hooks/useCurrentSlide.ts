import { useState, useEffect, useCallback } from 'react';
import { getCurrentSlideContext } from '../services/office/contextService';

export function useCurrentSlide() {
  const [slide, setSlide] = useState<{ index: number; text: string } | null>(null);

  const refresh = useCallback(async () => {
    try {
      const ctx = await getCurrentSlideContext();
      setSlide(ctx);
    } catch {
      // silently fail
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { slide, refresh };
}
