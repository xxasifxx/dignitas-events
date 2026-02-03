import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface ProgressIndicatorProps {
  currentStep: number;
  totalSteps: number;
  labels?: string[];
  className?: string;
}

export function ProgressIndicator({
  currentStep,
  totalSteps,
  labels,
  className,
}: ProgressIndicatorProps) {
  const progress = ((currentStep + 1) / totalSteps) * 100;

  return (
    <div className={cn("w-full", className)}>
      {/* Step counter */}
      <div className="flex items-center justify-between mb-4">
        <span className="text-caption">
          Step {currentStep + 1} of {totalSteps}
        </span>
        {labels && labels[currentStep] && (
          <span className="text-sm font-medium text-foreground">
            {labels[currentStep]}
          </span>
        )}
      </div>

      {/* Progress bar */}
      <div className="relative h-1 w-full bg-secondary rounded-full overflow-hidden">
        <motion.div
          className="absolute inset-y-0 left-0 bg-primary rounded-full"
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
        />
      </div>

      {/* Step dots (optional visual) */}
      <div className="flex items-center justify-between mt-4">
        {Array.from({ length: totalSteps }).map((_, index) => (
          <div
            key={index}
            className={cn(
              "w-2 h-2 rounded-full transition-all duration-300",
              index <= currentStep
                ? "bg-primary"
                : "bg-secondary"
            )}
          />
        ))}
      </div>
    </div>
  );
}
