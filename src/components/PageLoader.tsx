import { cn } from '@/lib/utils';

interface PageLoaderProps {
  className?: string;
}

export function PageLoader({ className }: PageLoaderProps) {
  return (
    <div className={cn(
      'min-h-screen flex items-center justify-center bg-background',
      className
    )}>
      <div className="flex flex-col items-center gap-4">
        {/* Elegant loading indicator */}
        <div className="relative w-12 h-12">
          {/* Outer ring */}
          <div className="absolute inset-0 rounded-full border-2 border-border" />
          {/* Animated arc */}
          <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-primary animate-spin" />
        </div>
        
        {/* Loading text */}
        <p className="text-sm text-muted-foreground tracking-widest uppercase">
          Loading
        </p>
      </div>
    </div>
  );
}
