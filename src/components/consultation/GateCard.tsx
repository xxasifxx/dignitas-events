import { motion } from "framer-motion";
import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { ProgressiveImage } from "@/components/ProgressiveImage";
import { useAnimation } from "@/contexts/AnimationContext";

interface GateCardProps {
  title: string;
  subtitle: string;
  description: string;
  icon: LucideIcon;
  delay?: number;
  onClick: () => void;
  className?: string;
  backgroundImage?: string;
}

export function GateCard({
  title,
  subtitle,
  description,
  icon: Icon,
  delay = 0,
  onClick,
  className,
  backgroundImage,
}: GateCardProps) {
  const { shouldAnimate } = useAnimation();

  // Animation variants - disabled on slow connections
  const animationProps = shouldAnimate
    ? {
        initial: { opacity: 0, y: 30 },
        animate: { opacity: 1, y: 0 },
        transition: { duration: 0.6, delay, ease: [0.4, 0, 0.2, 1] as const },
        whileHover: { y: -4 },
        whileTap: { scale: 0.98 },
      }
    : {
        initial: { opacity: 1, y: 0 },
        animate: { opacity: 1, y: 0 },
      };

  return (
    <motion.button
      {...animationProps}
      onClick={onClick}
      className={cn(
        "group relative w-full text-left overflow-hidden",
        "rounded-xl border border-border",
        "shadow-soft hover:shadow-elevated",
        "transition-all duration-500 ease-out",
        "focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2",
        backgroundImage ? "min-h-[320px] md:min-h-[380px]" : "bg-card p-8 md:p-10",
        className
      )}
    >
      {/* Background image layer with progressive loading */}
      {backgroundImage && (
        <div className="absolute inset-0 z-0">
          <ProgressiveImage
            src={backgroundImage}
            alt=""
            containerClassName="w-full h-full"
            className={cn(
              "transition-transform duration-700 ease-out",
              shouldAnimate && "group-hover:scale-105"
            )}
            skeletonClassName="bg-charcoal-light"
          />
          {/* Warm gold-tinted gradient overlay for text readability */}
          <div className="absolute inset-0 bg-gradient-to-t from-[hsl(30,20%,8%,0.88)] via-[hsl(35,25%,15%,0.55)] to-[hsl(38,30%,20%,0.35)] group-hover:from-[hsl(30,20%,8%,0.82)] group-hover:via-[hsl(35,25%,15%,0.48)] group-hover:to-[hsl(38,30%,20%,0.28)] transition-all duration-500" />
        </div>
      )}

      {/* Content layer */}
      <div className={cn(
        "relative z-10",
        backgroundImage ? "p-8 md:p-10 h-full flex flex-col justify-end" : ""
      )}>
        {/* Subtle gold accent line at top - only for non-image cards */}
        {!backgroundImage && (
          <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
        )}

        {/* Icon with gold accent */}
        <div className={cn(
          "mb-6 inline-flex items-center justify-center w-14 h-14 rounded-full transition-colors duration-300",
          backgroundImage 
            ? "bg-white/10 backdrop-blur-sm group-hover:bg-white/20" 
            : "bg-secondary group-hover:bg-primary/10"
        )}>
          <Icon 
            className={cn(
              "w-7 h-7",
              backgroundImage ? "text-gold-light" : "text-primary"
            )} 
            strokeWidth={1.5} 
          />
        </div>

        {/* Subtitle/Category */}
        <p className={cn(
          "text-caption mb-2",
          backgroundImage ? "text-gold-light" : "text-primary/80"
        )}>
          {subtitle}
        </p>

        {/* Title */}
        <h3 className={cn(
          "font-serif text-2xl md:text-3xl font-medium mb-4 transition-colors duration-300",
          backgroundImage 
            ? "text-cream group-hover:text-gold-light" 
            : "text-foreground group-hover:text-primary"
        )}>
          {title}
        </h3>

        {/* Description */}
        <p className={cn(
          "text-body-elegant leading-relaxed",
          backgroundImage ? "text-cream/80" : "text-muted-foreground"
        )}>
          {description}
        </p>

        {/* Arrow indicator */}
        <div className={cn(
          "mt-6 flex items-center opacity-0 group-hover:opacity-100 transition-opacity duration-300",
          backgroundImage ? "text-gold-light" : "text-primary"
        )}>
          <span className="text-sm font-medium tracking-wide">Begin Journey</span>
          <svg
            className="ml-2 w-4 h-4 transform group-hover:translate-x-1 transition-transform duration-300"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
          </svg>
        </div>
      </div>
    </motion.button>
  );
}
