import { motion } from "framer-motion";
import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface GateCardProps {
  title: string;
  subtitle: string;
  description: string;
  icon: LucideIcon;
  delay?: number;
  onClick: () => void;
  className?: string;
}

export function GateCard({
  title,
  subtitle,
  description,
  icon: Icon,
  delay = 0,
  onClick,
  className,
}: GateCardProps) {
  return (
    <motion.button
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay, ease: [0.4, 0, 0.2, 1] }}
      whileHover={{ y: -4 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className={cn(
        "group relative w-full text-left",
        "rounded-xl border border-border bg-card p-8 md:p-10",
        "shadow-soft hover:shadow-elevated",
        "transition-all duration-500 ease-out",
        "focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2",
        className
      )}
    >
      {/* Subtle gold accent line at top */}
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

      {/* Icon with gold accent */}
      <div className="mb-6 inline-flex items-center justify-center w-14 h-14 rounded-full bg-secondary group-hover:bg-primary/10 transition-colors duration-300">
        <Icon className="w-7 h-7 text-primary" strokeWidth={1.5} />
      </div>

      {/* Subtitle/Category */}
      <p className="text-caption mb-2 text-primary/80">{subtitle}</p>

      {/* Title */}
      <h3 className="font-serif text-2xl md:text-3xl font-medium text-foreground mb-4 group-hover:text-primary transition-colors duration-300">
        {title}
      </h3>

      {/* Description */}
      <p className="text-body-elegant text-muted-foreground leading-relaxed">
        {description}
      </p>

      {/* Arrow indicator */}
      <div className="mt-6 flex items-center text-primary opacity-0 group-hover:opacity-100 transition-opacity duration-300">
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
    </motion.button>
  );
}
