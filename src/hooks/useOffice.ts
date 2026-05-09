import { useState, useEffect, useCallback } from 'react';

interface OfficeState {
  isReady: boolean;
  host: string;
  platform: string;
}

export function useOffice(): OfficeState {
  const [state, setState] = useState<OfficeState>({
    isReady: false,
    host: '',
    platform: '',
  });

  const init = useCallback(() => {
    if (typeof Office === 'undefined' || !Office.onReady) {
      // In browser dev mode without Office, retry
      return;
    }

    Office.onReady((info) => {
      setState({
        isReady: true,
        host: info.host?.toString() || '',
        platform: info.platform?.toString() || '',
      });
    });
  }, []);

  useEffect(() => {
    init();
  }, [init]);

  return state;
}
