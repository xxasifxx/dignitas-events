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
        "bg-card flex flex-col",
        className
      )}
    >
      {/* Image section on top */}
      {backgroundImage && (
        <div className="relative w-full h-48 md:h-56 overflow-hidden">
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
        </div>
      )}

      {/* Content section below */}
      <div className="p-8 md:p-10 flex flex-col flex-1">
        {/* Subtle gold accent line at top */}
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

        {/* Icon with gold accent */}
        <div className="mb-6 inline-flex items-center justify-center w-14 h-14 rounded-full bg-secondary group-hover:bg-primary/10 transition-colors duration-300">
          <Icon className="w-7 h-7 text-primary" strokeWidth={1.5} />
        </div>

        {/* Subtitle/Category */}
        <p className="text-caption mb-2 text-primary/80">
          {subtitle}
        </p>

        {/* Title */}
        <h3 className="font-serif text-2xl md:text-3xl font-medium mb-4 transition-colors duration-300 text-foreground group-hover:text-primary">
          {title}
        </h3>

        {/* Description */}
        <p className="text-body-elegant leading-relaxed text-muted-foreground">
          {description}
        </p>

        {/* Arrow indicator */}
        <div className="mt-6 flex items-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 text-primary">
          <span className="text-sm font-medium tracking-wide">شروع کریں</span>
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
