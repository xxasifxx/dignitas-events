import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ConsultationProvider, useConsultation } from "@/contexts/ConsultationContext";
import { FormStepLayout } from "@/components/consultation/FormStepLayout";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { sendToWhatsApp } from "@/lib/whatsapp";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";
import { useThemedIcons, IconName } from "@/hooks/useThemedIcons";

const stepLabels = ["Your Craft", "Partnership", "Introduction"];

const expertiseOptions: { value: string; label: string; iconName: IconName }[] = [
  { value: "photography", label: "Photography", iconName: "photography" },
  { value: "videography", label: "Videography", iconName: "videography" },
  { value: "floral", label: "Floral Design", iconName: "floral" },
  { value: "catering", label: "Catering & Culinary", iconName: "catering" },
  { value: "entertainment", label: "Entertainment & Music", iconName: "entertainment" },
  { value: "decor", label: "Event Styling & Decor", iconName: "decor" },
  { value: "rentals", label: "Furniture & Rentals", iconName: "rentals" },
  { value: "lighting", label: "Lighting & AV", iconName: "lighting" },
  { value: "stationery", label: "Stationery & Print", iconName: "stationery" },
  { value: "fashion", label: "Fashion & Styling", iconName: "fashion" },
  { value: "makeup", label: "Hair & Makeup", iconName: "makeup" },
  { value: "venue", label: "Venue Partnership", iconName: "venue" },
  { value: "other", label: "Other Creative Service", iconName: "other-creative" },
];

const collaborationTypes = [
  { value: "project", label: "Single Collaboration", description: "Let's start with one project together" },
  { value: "retainer", label: "Creative Ecosystem", description: "I want to be part of your ongoing network" },
  { value: "exclusive", label: "Creative Home", description: "I'm looking for a dedicated partnership" },
  { value: "explore", label: "Curious", description: "I'd like to explore what partnership could look like" },
];

// Step 1: Expertise
function StepExpertise() {
  const { data, updateData, setIsStepValid } = useConsultation();
  const { icons } = useThemedIcons();

  useEffect(() => {
    setIsStepValid((data.expertise?.length || 0) > 0);
  }, [data.expertise, setIsStepValid]);

  const toggleExpertise = (value: string) => {
    const current = data.expertise || [];
    const updated = current.includes(value)
      ? current.filter((e) => e !== value)
      : [...current, value];
    updateData({ expertise: updated });
  };

  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <Label className="text-base font-medium">What craft do you bring to the world? *</Label>
        <p className="text-sm text-muted-foreground">Select all that define your expertise</p>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {expertiseOptions.map((option) => {
            const selected = data.expertise?.includes(option.value);
            return (
              <button
                key={option.value}
                onClick={() => toggleExpertise(option.value)}
                className={cn(
                  "p-5 rounded-xl border text-center transition-all duration-300 ease-out",
                  "hover:-translate-y-0.5 hover:shadow-lg hover:border-primary/50",
                  selected
                    ? "border-primary bg-primary/5 shadow-md ring-1 ring-primary/20"
                    : "border-border bg-card"
                )}
              >
                <img 
                  src={icons[option.iconName]} 
                  alt="" 
                  className="w-10 h-10 mx-auto mb-3 object-contain"
                />
                <p className="font-medium text-foreground text-sm">{option.label}</p>
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="portfolioUrl" className="text-base font-medium">
          Portfolio / Website (optional)
        </Label>
        <Input
          id="portfolioUrl"
          type="url"
          value={data.portfolioUrl || ""}
          onChange={(e) => updateData({ portfolioUrl: e.target.value })}
          placeholder="https://yourportfolio.com or Instagram handle"
          className="h-12"
        />
      </div>
    </div>
  );
}

// Step 2: Collaboration
function StepCollaboration() {
  const { data, updateData, setIsStepValid } = useConsultation();

  useEffect(() => {
    setIsStepValid(!!data.collaborationType);
  }, [data.collaborationType, setIsStepValid]);

  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <Label className="text-base font-medium">What kind of partnership resonates with you? *</Label>
        <div className="space-y-3">
          {collaborationTypes.map((type) => (
            <button
              key={type.value}
              onClick={() => updateData({ collaborationType: type.value })}
              className={cn(
                "w-full p-5 rounded-lg border text-left transition-all duration-300",
                "hover:border-primary/50 hover:bg-secondary/30 hover:translate-x-1",
                data.collaborationType === type.value
                  ? "border-primary bg-primary/5"
                  : "border-border"
              )}
            >
              <p className="font-medium text-foreground">{type.label}</p>
              <p className="text-sm text-muted-foreground">{type.description}</p>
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

  const expertiseLabels = data.expertise?.map(e => 
    expertiseOptions.find(o => o.value === e)?.label || e
  ).join(", ");

  const collaborationLabel = collaborationTypes.find(c => c.value === data.collaborationType)?.label || data.collaborationType;

  return (
    <div className="space-y-8">
      <div className="p-6 rounded-lg bg-secondary/30 space-y-4">
        <h3 className="font-serif text-xl font-medium text-foreground">Your Creative Profile</h3>
        <div className="space-y-4 text-sm">
          <div>
            <p className="text-muted-foreground">Expertise</p>
            <p className="font-medium text-foreground">{expertiseLabels}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Collaboration Type</p>
            <p className="font-medium text-foreground">{collaborationLabel}</p>
          </div>
          {data.portfolioUrl && (
            <div>
              <p className="text-muted-foreground">Portfolio</p>
              <p className="font-medium text-foreground">{data.portfolioUrl}</p>
            </div>
          )}
        </div>
      </div>

      <div className="p-8 rounded-xl bg-primary/5 border border-primary/20 text-center space-y-4">
        <div className="w-16 h-16 mx-auto rounded-full bg-[#25D366] flex items-center justify-center">
          <WhatsAppIcon className="text-white" />
        </div>
        <h3 className="font-serif text-2xl font-medium text-foreground">
          Introduce Yourself
        </h3>
        <p className="text-muted-foreground max-w-md mx-auto">
          Our Creative Director personally reviews every application. We see your craft, not just your category.
        </p>
      </div>
    </div>
  );
}

// Main Component
function CreativeConsultationContent() {
  const navigate = useNavigate();
  const { currentStep, totalSteps, nextStep, prevStep, isStepValid, setTotalSteps, data } = useConsultation();
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    setTotalSteps(3);
  }, [setTotalSteps]);

  const stepTitles = [
    "What craft do you bring to the world?",
    "What kind of partnership calls to you?",
    "Your Creative Profile",
  ];

  const stepSubtitles = [
    "Beyond categories, we see the artistry in your work",
    "Find the collaboration model that fits your creative journey",
    "Our Creative Director personally reviews every profile",
  ];

  const handleSubmit = async () => {
    setIsSubmitting(true);
    
    const expertiseLabels = data.expertise?.map(e => 
      expertiseOptions.find(o => o.value === e)?.label || e
    ).join(", ");
    const collaborationLabel = collaborationTypes.find(c => c.value === data.collaborationType)?.label || data.collaborationType;
    
    const message = 
      `*Creative Partner Application*\n\n` +
      `*Expertise:* ${expertiseLabels}\n` +
      `*Collaboration:* ${collaborationLabel}\n` +
      `*Portfolio:* ${data.portfolioUrl || "Will share"}\n\n` +
      `I'd like to explore partnering with Dignitas.`;
    
    await sendToWhatsApp({
      message,
      onSuccess: () => navigate("/consultation/thank-you"),
    });
  };

  const renderStep = () => {
    switch (currentStep) {
      case 0: return <StepExpertise />;
      case 1: return <StepCollaboration />;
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

export default function CreativeConsultation() {
  return (
    <ConsultationProvider>
      <CreativeConsultationContent />
    </ConsultationProvider>
  );
}
