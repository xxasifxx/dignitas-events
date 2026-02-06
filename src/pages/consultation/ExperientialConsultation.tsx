import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ConsultationProvider, useConsultation } from "@/contexts/ConsultationContext";
import { FormStepLayout } from "@/components/consultation/FormStepLayout";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { sendToWhatsApp } from "@/lib/whatsapp";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";

// Import experience type icons
import iconCulinary from "@/assets/icons/icon-culinary.png";
import iconCultural from "@/assets/icons/icon-cultural.png";
import iconAdventure from "@/assets/icons/icon-adventure.png";
import iconWellness from "@/assets/icons/icon-wellness.png";
import iconCelebration from "@/assets/icons/icon-celebration.png";
import iconGift from "@/assets/icons/icon-gift.png";

const stepLabels = ["Experience", "Details", "Send"];

const experienceTypes = [
  { value: "culinary", label: "Culinary Journey", icon: iconCulinary },
  { value: "cultural", label: "Cultural Immersion", icon: iconCultural },
  { value: "adventure", label: "Adventure & Nature", icon: iconAdventure },
  { value: "wellness", label: "Wellness Retreat", icon: iconWellness },
  { value: "celebration", label: "Intimate Celebration", icon: iconCelebration },
  { value: "surprise", label: "Surprise Experience", icon: iconGift },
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
  { value: "budget", label: "Under ₱10K" },
  { value: "moderate", label: "₱10K - ₱30K" },
  { value: "premium", label: "₱30K - ₱75K" },
  { value: "luxury", label: "₱75K+" },
  { value: "flexible", label: "Flexible" },
];

// Step 1: Experience Type
function StepExperience() {
  const { data, updateData, setIsStepValid } = useConsultation();

  useEffect(() => {
    setIsStepValid(!!data.experienceType);
  }, [data.experienceType, setIsStepValid]);

  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <Label className="text-base font-medium">What experience calls to you? *</Label>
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
                  src={type.icon} 
                  alt="" 
                  className="w-16 h-16 mx-auto mb-4 object-contain"
                />
                <p className="font-medium text-foreground text-sm">{type.label}</p>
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

  useEffect(() => {
    setIsStepValid(true);
  }, [setIsStepValid]);

  const experienceData = experienceTypes.find(t => t.value === data.experienceType);
  const experienceLabel = experienceData?.label || data.experienceType;
  const experienceIcon = experienceData?.icon;

  return (
    <div className="space-y-8">
      <div className="p-6 rounded-lg bg-secondary/30 space-y-4">
        <div className="flex items-center gap-3">
          {experienceIcon && (
            <img src={experienceIcon} alt="" className="w-10 h-10 object-contain" />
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
          Continue on WhatsApp
        </h3>
        <p className="text-muted-foreground max-w-md mx-auto">
          We'll get back to you within 2 hours to curate the perfect experience.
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
    "What adventure awaits?",
    "Tell us more",
    "Send via WhatsApp",
  ];

  const stepSubtitles = [
    "Choose the experience that calls to you",
    "Help us tailor the perfect moment",
    "We'll be in touch shortly",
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
