import { useState, useEffect } from 'react';

interface NetworkStatus {
  effectiveType: 'slow-2g' | '2g' | '3g' | '4g' | 'unknown';
  isOnline: boolean;
  saveData: boolean;
  isSlowConnection: boolean;
}

interface NetworkInformation extends EventTarget {
  effectiveType?: 'slow-2g' | '2g' | '3g' | '4g';
  saveData?: boolean;
  addEventListener(type: 'change', listener: () => void): void;
  removeEventListener(type: 'change', listener: () => void): void;
}

declare global {
  interface Navigator {
    connection?: NetworkInformation;
    mozConnection?: NetworkInformation;
    webkitConnection?: NetworkInformation;
  }
}

function getConnection(): NetworkInformation | undefined {
  return navigator.connection || navigator.mozConnection || navigator.webkitConnection;
}

function getNetworkStatus(): NetworkStatus {
  const connection = getConnection();
  const effectiveType = connection?.effectiveType || 'unknown';
  const saveData = connection?.saveData || false;
  const isOnline = typeof navigator !== 'undefined' ? navigator.onLine : true;
  
  // Consider slow if 2g, slow-2g, or user has save-data enabled
  const isSlowConnection = 
    effectiveType === 'slow-2g' || 
    effectiveType === '2g' || 
    saveData ||
    !isOnline;

  return {
    effectiveType,
    isOnline,
    saveData,
    isSlowConnection,
  };
}

export function useNetworkStatus(): NetworkStatus {
  const [status, setStatus] = useState<NetworkStatus>(getNetworkStatus);

  useEffect(() => {
    const connection = getConnection();
    
    const updateStatus = () => {
      setStatus(getNetworkStatus());
    };

    // Listen to connection changes
    connection?.addEventListener('change', updateStatus);
    
    // Listen to online/offline events
    window.addEventListener('online', updateStatus);
    window.addEventListener('offline', updateStatus);

    return () => {
      connection?.removeEventListener('change', updateStatus);
      window.removeEventListener('online', updateStatus);
      window.removeEventListener('offline', updateStatus);
    };
  }, []);

  return status;
}
