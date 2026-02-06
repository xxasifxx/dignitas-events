import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ConsultationProvider, useConsultation } from "@/contexts/ConsultationContext";
import { FormStepLayout } from "@/components/consultation/FormStepLayout";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { sendToWhatsApp } from "@/lib/whatsapp";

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
          {experienceTypes.map((type) => (
            <motion.button
              key={type.value}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => updateData({ experienceType: type.value })}
              className={cn(
                "p-6 rounded-lg border text-center transition-all duration-300",
                data.experienceType === type.value
                  ? "border-primary bg-primary/5 shadow-soft"
                  : "border-border hover:border-primary/50 hover:bg-secondary/50"
              )}
            >
              <img 
                src={type.icon} 
                alt="" 
                className="w-12 h-12 mx-auto mb-3 object-contain"
              />
              <p className="font-medium text-foreground text-sm">{type.label}</p>
            </motion.button>
          ))}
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
            <motion.button
              key={size.value}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => updateData({ groupSize: size.value })}
              className={cn(
                "px-5 py-3 rounded-full border transition-all duration-300",
                data.groupSize === size.value
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border hover:border-primary/50"
              )}
            >
              {size.label}
            </motion.button>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        <Label className="text-base font-medium">When? *</Label>
        <div className="flex flex-wrap gap-3">
          {timeframes.map((time) => (
            <motion.button
              key={time.value}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => updateData({ timeframe: time.value })}
              className={cn(
                "px-5 py-3 rounded-full border transition-all duration-300",
                data.timeframe === time.value
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border hover:border-primary/50"
              )}
            >
              {time.label}
            </motion.button>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        <Label className="text-base font-medium">Budget per person</Label>
        <div className="flex flex-wrap gap-3">
          {budgetRanges.map((range) => (
            <motion.button
              key={range.value}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => updateData({ budgetRange: range.value })}
              className={cn(
                "px-5 py-3 rounded-full border transition-all duration-300",
                data.budgetRange === range.value
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border hover:border-primary/50"
              )}
            >
              {range.label}
            </motion.button>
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
          <svg className="w-8 h-8 text-white" fill="currentColor" viewBox="0 0 24 24">
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
          </svg>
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
