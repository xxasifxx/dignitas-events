import React, { createContext, useContext, useMemo } from 'react';
import { useNetworkStatus } from '@/hooks/useNetworkStatus';

interface AnimationContextValue {
  shouldAnimate: boolean;
  isSlowConnection: boolean;
  prefersReducedMotion: boolean;
}

const AnimationContext = createContext<AnimationContextValue>({
  shouldAnimate: true,
  isSlowConnection: false,
  prefersReducedMotion: false,
});

export function AnimationProvider({ children }: { children: React.ReactNode }) {
  const { isSlowConnection } = useNetworkStatus();
  
  const prefersReducedMotion = useMemo(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }, []);

  const value = useMemo<AnimationContextValue>(() => ({
    shouldAnimate: !isSlowConnection && !prefersReducedMotion,
    isSlowConnection,
    prefersReducedMotion,
  }), [isSlowConnection, prefersReducedMotion]);

  return (
    <AnimationContext.Provider value={value}>
      {children}
    </AnimationContext.Provider>
  );
}

export function useAnimation() {
  return useContext(AnimationContext);
}
