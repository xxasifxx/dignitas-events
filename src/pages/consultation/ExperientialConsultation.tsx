import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ConsultationProvider, useConsultation } from "@/contexts/ConsultationContext";
import { FormStepLayout } from "@/components/consultation/FormStepLayout";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { sendToWhatsApp } from "@/lib/whatsapp";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";
import { useThemedIcons, IconName } from "@/hooks/useThemedIcons";

const stepLabels = ["The Feeling", "Details", "Quick Response"];

const experienceTypes: { value: string; label: string; description: string; iconName: IconName }[] = [
  { value: "culinary", label: "Culinary Journey", description: "Feed the soul, not just the appetite", iconName: "culinary" },
  { value: "cultural", label: "Cultural Immersion", description: "Discover stories woven into place", iconName: "cultural" },
  { value: "adventure", label: "Adventure", description: "Remember what it feels like to be surprised", iconName: "adventure" },
  { value: "wellness", label: "Wellness", description: "Pause. Breathe. Return to yourself.", iconName: "wellness" },
  { value: "celebration", label: "Intimate Celebration", description: "Small gatherings, big feelings", iconName: "celebration" },
  { value: "surprise", label: "Surprise Experience", description: "Someone deserves to feel celebrated", iconName: "gift" },
];

const groupSizes = [
  { value: "solo", label: "Just Me" },
  { value: "couple", label: "Couple" },
  { value: "small", label: "3-6 people" },
  { value: "medium", label: "7-12 people" },
  { value: "large", label: "12+ people" },
];

const timeframes = [
  { value: "today", label: "Today/Tomorrow" },
  { value: "this-week", label: "This Week" },
  { value: "this-month", label: "This Month" },
  { value: "planning", label: "Still Planning" },
];

const budgetRanges = [
  { value: "budget", label: "Under Rs. 10K" },
  { value: "moderate", label: "Rs. 10K - Rs. 30K" },
  { value: "premium", label: "Rs. 30K - Rs. 75K" },
  { value: "luxury", label: "Rs. 75K+" },
  { value: "flexible", label: "Flexible" },
];

// Step 1: Experience Type
function StepExperience() {
  const { data, updateData, setIsStepValid } = useConsultation();
  const { icons } = useThemedIcons();

  useEffect(() => {
    setIsStepValid(!!data.experienceType);
  }, [data.experienceType, setIsStepValid]);

  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <Label className="text-base font-medium">What feeling are you chasing? *</Label>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {experienceTypes.map((type) => {
            const selected = data.experienceType === type.value;
            return (
              <button
                key={type.value}
                onClick={() => updateData({ experienceType: type.value })}
                className={cn(
                  "p-6 rounded-xl border text-center transition-all duration-300 ease-out",
                  "hover:-translate-y-0.5 hover:shadow-lg hover:border-primary/50",
                  selected
                    ? "border-primary bg-primary/5 shadow-md ring-1 ring-primary/20"
                    : "border-border bg-card hover:bg-secondary/50"
                )}
              >
                <img 
                  src={icons[type.iconName]} 
                  alt="" 
                  className="w-12 h-12 mx-auto mb-3 object-contain"
                />
                <p className="font-medium text-foreground text-sm">{type.label}</p>
                <p className="text-xs text-muted-foreground mt-1">{type.description}</p>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// Step 2: Details
function StepDetails() {
  const { data, updateData, setIsStepValid } = useConsultation();

  useEffect(() => {
    setIsStepValid(!!data.groupSize && !!data.timeframe);
  }, [data.groupSize, data.timeframe, setIsStepValid]);

  return (
    <div className="space-y-10">
      <div className="space-y-4">
        <Label className="text-base font-medium">How many people? *</Label>
        <div className="flex flex-wrap gap-3">
          {groupSizes.map((size) => (
            <button
              key={size.value}
              onClick={() => updateData({ groupSize: size.value })}
              className={cn(
                "px-5 py-3 rounded-full border transition-all duration-300",
                "hover:border-primary/50 hover:bg-secondary/30",
                data.groupSize === size.value
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border"
              )}
            >
              {size.label}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        <Label className="text-base font-medium">When? *</Label>
        <div className="flex flex-wrap gap-3">
          {timeframes.map((time) => (
            <button
              key={time.value}
              onClick={() => updateData({ timeframe: time.value })}
              className={cn(
                "px-5 py-3 rounded-full border transition-all duration-300",
                "hover:border-primary/50 hover:bg-secondary/30",
                data.timeframe === time.value
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border"
              )}
            >
              {time.label}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        <Label className="text-base font-medium">Budget per person</Label>
        <div className="flex flex-wrap gap-3">
          {budgetRanges.map((range) => (
            <button
              key={range.value}
              onClick={() => updateData({ budgetRange: range.value })}
              className={cn(
                "px-5 py-3 rounded-full border transition-all duration-300",
                "hover:border-primary/50 hover:bg-secondary/30",
                data.budgetRange === range.value
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border"
              )}
            >
              {range.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

// Step 3: Send
function StepSend() {
  const { data, setIsStepValid } = useConsultation();
  const { icons } = useThemedIcons();

  useEffect(() => {
    setIsStepValid(true);
  }, [setIsStepValid]);

  const experienceData = experienceTypes.find(t => t.value === data.experienceType);
  const experienceLabel = experienceData?.label || data.experienceType;

  return (
    <div className="space-y-8">
      <div className="p-6 rounded-lg bg-secondary/30 space-y-4">
        <div className="flex items-center gap-3">
          {experienceData && (
            <img src={icons[experienceData.iconName]} alt="" className="w-10 h-10 object-contain" />
          )}
          <h3 className="font-serif text-xl font-medium text-foreground">{experienceLabel}</h3>
        </div>
        <div className="grid grid-cols-3 gap-4 text-sm">
          <div>
            <p className="text-muted-foreground">Group</p>
            <p className="font-medium text-foreground">{groupSizes.find(g => g.value === data.groupSize)?.label}</p>
          </div>
          <div>
            <p className="text-muted-foreground">When</p>
            <p className="font-medium text-foreground">{timeframes.find(t => t.value === data.timeframe)?.label}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Budget</p>
            <p className="font-medium text-foreground">{budgetRanges.find(b => b.value === data.budgetRange)?.label || "Flexible"}</p>
          </div>
        </div>
      </div>

      <div className="p-8 rounded-xl bg-primary/5 border border-primary/20 text-center space-y-4">
        <div className="w-16 h-16 mx-auto rounded-full bg-[#25D366] flex items-center justify-center">
          <WhatsAppIcon className="text-white" />
        </div>
        <h3 className="font-serif text-2xl font-medium text-foreground">
          We'll Curate Options Shortly
        </h3>
        <p className="text-muted-foreground max-w-md mx-auto">
          We'll respond within 2 hours with curated experiences tailored to your moment.
        </p>
      </div>
    </div>
  );
}

// Main Component
function ExperientialConsultationContent() {
  const navigate = useNavigate();
  const { currentStep, totalSteps, nextStep, prevStep, isStepValid, setTotalSteps, data } = useConsultation();
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    setTotalSteps(3);
  }, [setTotalSteps]);

  const stepTitles = [
    "What feeling are you chasing?",
    "A few quick details",
    "Your Perfect Moment",
  ];

  const stepSubtitles = [
    "Choose the experience that speaks to you",
    "Help us tailor something truly personal",
    "We'll respond within 2 hours",
  ];

  const handleSubmit = async () => {
    setIsSubmitting(true);
    
    const experienceLabel = experienceTypes.find(t => t.value === data.experienceType)?.label || data.experienceType;
    const groupLabel = groupSizes.find(g => g.value === data.groupSize)?.label || data.groupSize;
    const timeLabel = timeframes.find(t => t.value === data.timeframe)?.label || data.timeframe;
    const budgetLabel = budgetRanges.find(b => b.value === data.budgetRange)?.label || "Flexible";
    
    const message = 
      `*Experience Request*\n\n` +
      `*Experience:* ${experienceLabel}\n` +
      `*Group:* ${groupLabel}\n` +
      `*When:* ${timeLabel}\n` +
      `*Budget:* ${budgetLabel}\n\n` +
      `I'd like to book this experience with Dignitas.`;
    
    await sendToWhatsApp({
      message,
      onSuccess: () => navigate("/consultation/thank-you"),
    });
  };

  const renderStep = () => {
    switch (currentStep) {
      case 0: return <StepExperience />;
      case 1: return <StepDetails />;
      case 2: return <StepSend />;
      default: return null;
    }
  };

  return (
    <FormStepLayout
      currentStep={currentStep}
      totalSteps={totalSteps}
      stepLabels={stepLabels}
      title={stepTitles[currentStep]}
      subtitle={stepSubtitles[currentStep]}
      onNext={nextStep}
      onPrev={prevStep}
      onSubmit={handleSubmit}
      isNextDisabled={!isStepValid}
      isSubmitting={isSubmitting}
      submitLabel="Open WhatsApp"
    >
      {renderStep()}
    </FormStepLayout>
  );
}

export default function ExperientialConsultation() {
  return (
    <ConsultationProvider>
      <ExperientialConsultationContent />
    </ConsultationProvider>
  );
}
