import { motion, AnimatePresence } from "framer-motion";
import { ReactNode } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ProgressIndicator } from "./ProgressIndicator";
import { cn } from "@/lib/utils";
import { useAnimation } from "@/contexts/AnimationContext";
import { useFormConfirmation } from "@/hooks/useFormConfirmation";

interface FormStepLayoutProps {
  children: ReactNode;
  currentStep: number;
  totalSteps: number;
  stepLabels?: string[];
  title: string;
  subtitle?: string;
  onNext: () => void;
  onPrev: () => void;
  onSubmit?: () => void;
  isNextDisabled?: boolean;
  isSubmitting?: boolean;
  submitLabel?: string;
  className?: string;
  hasUnsavedData?: boolean;
}

const slideVariants = {
  enter: (direction: number) => ({
    x: direction > 0 ? 100 : -100,
    opacity: 0,
  }),
  center: {
    x: 0,
    opacity: 1,
  },
  exit: (direction: number) => ({
    x: direction < 0 ? 100 : -100,
    opacity: 0,
  }),
};

export function FormStepLayout({
  children,
  currentStep,
  totalSteps,
  stepLabels,
  title,
  subtitle,
  onNext,
  onPrev,
  onSubmit,
  isNextDisabled = false,
  isSubmitting = false,
  submitLabel = "Submit",
  className,
  hasUnsavedData = true,
}: FormStepLayoutProps) {
  const navigate = useNavigate();
  const { shouldAnimate } = useAnimation();
  const isFirstStep = currentStep === 0;
  const isLastStep = currentStep === totalSteps - 1;

  // Warn users before leaving with unsaved form data
  useFormConfirmation(hasUnsavedData && currentStep > 0);

  const handleClose = () => {
    if (currentStep > 0) {
      const confirmed = window.confirm(
        "Are you sure you want to leave? Your progress will be lost."
      );
      if (!confirmed) return;
    }
    navigate("/");
  };

  // Animation variants - conditionally apply based on network status
  const animationProps = shouldAnimate
    ? {
        variants: slideVariants,
        initial: "enter" as const,
        animate: "center" as const,
        exit: "exit" as const,
        custom: 1,
        transition: { duration: 0.3, ease: [0.4, 0, 0.2, 1] as const },
      }
    : {};

  return (
    <div className={cn("min-h-screen bg-background", className)}>
      {/* Header with progress and close button */}
      <header className="sticky top-0 z-50 bg-background/95 backdrop-blur-sm border-b border-border">
        <div className="max-w-3xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between gap-4 mb-4">
            {/* Logo/Brand */}
            <button 
              onClick={handleClose}
              className="font-serif text-lg font-medium text-foreground hover:text-primary transition-colors"
            >
              Dignitas
            </button>
            
            {/* Close button */}
            <button
              onClick={handleClose}
              className="p-2 rounded-full text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
              aria-label="Close and return home"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          
          <ProgressIndicator
            currentStep={currentStep}
            totalSteps={totalSteps}
            labels={stepLabels}
          />
        </div>
      </header>

      {/* Main content area */}
      <main className="max-w-3xl mx-auto px-6 py-12 md:py-16">
        {/* Step title */}
        <motion.div
          key={`title-${currentStep}`}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="mb-10"
        >
          <h2 className="text-headline text-foreground mb-3">{title}</h2>
          {subtitle && (
            <p className="text-lg text-muted-foreground font-light">
              {subtitle}
            </p>
          )}
        </motion.div>

        {/* Form content with animation */}
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={currentStep}
            {...animationProps}
          >
            {children}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Navigation footer */}
      <footer className="fixed bottom-0 left-0 right-0 bg-background/95 backdrop-blur-sm border-t border-border">
        <div className="max-w-3xl mx-auto px-6 py-4 flex items-center justify-between">
          <Button
            variant="ghost"
            onClick={onPrev}
            disabled={isFirstStep}
            className={cn(
              "gap-2",
              isFirstStep && "invisible"
            )}
          >
            <ChevronLeft className="w-4 h-4" />
            Back
          </Button>

          {isLastStep ? (
            <Button
              onClick={onSubmit}
              disabled={isNextDisabled || isSubmitting}
              className="gap-2 min-w-[140px]"
            >
              {isSubmitting ? "Opening..." : submitLabel}
            </Button>
          ) : (
            <Button
              onClick={onNext}
              disabled={isNextDisabled}
              className="gap-2"
            >
              Continue
              <ChevronRight className="w-4 h-4" />
            </Button>
          )}
        </div>
      </footer>
    </div>
  );
}
