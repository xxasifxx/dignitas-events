import { useEffect, useRef, useState, ReactNode } from "react";
import { Skeleton } from "@/components/ui/skeleton";

interface LazySectionProps {
  children: ReactNode;
  fallbackHeight?: string;
  rootMargin?: string;
  className?: string;
}

/**
 * LazySection - Intersection Observer based lazy loading wrapper
 * Delays rendering of children until they're about to enter the viewport
 */
export function LazySection({ 
  children, 
  fallbackHeight = "300px",
  rootMargin = "100px",
  className 
}: LazySectionProps) {
  const [isVisible, setIsVisible] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect(); // Stop observing once visible
        }
      },
      { rootMargin }
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, [rootMargin]);

  return (
    <div ref={ref} className={className}>
      {isVisible ? (
        children
      ) : (
        <div 
          className="w-full flex items-center justify-center"
          style={{ minHeight: fallbackHeight }}
        >
          <div className="w-full max-w-6xl mx-auto px-6 space-y-8">
            <Skeleton className="h-8 w-64 mx-auto" />
            <Skeleton className="h-4 w-96 mx-auto" />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <Skeleton className="h-48 rounded-2xl" />
              <Skeleton className="h-48 rounded-2xl" />
              <Skeleton className="h-48 rounded-2xl" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
