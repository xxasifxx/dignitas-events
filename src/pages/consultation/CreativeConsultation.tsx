import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ConsultationProvider, useConsultation } from "@/contexts/ConsultationContext";
import { FormStepLayout } from "@/components/consultation/FormStepLayout";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { sendToWhatsApp } from "@/lib/whatsapp";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";

// Import expertise icons
import iconPhotography from "@/assets/icons/icon-photography.png";
import iconVideography from "@/assets/icons/icon-videography.png";
import iconFloral from "@/assets/icons/icon-floral.png";
import iconCatering from "@/assets/icons/icon-catering.png";
import iconEntertainment from "@/assets/icons/icon-entertainment.png";
import iconDecor from "@/assets/icons/icon-decor.png";
import iconRentals from "@/assets/icons/icon-rentals.png";
import iconLighting from "@/assets/icons/icon-lighting.png";
import iconStationery from "@/assets/icons/icon-stationery.png";
import iconFashion from "@/assets/icons/icon-fashion.png";
import iconMakeup from "@/assets/icons/icon-makeup.png";
import iconVenue from "@/assets/icons/icon-venue.png";
import iconOtherCreative from "@/assets/icons/icon-other-creative.png";

const stepLabels = ["Expertise", "Collaboration", "Send"];

const expertiseOptions = [
  { value: "photography", label: "Photography", icon: iconPhotography },
  { value: "videography", label: "Videography", icon: iconVideography },
  { value: "floral", label: "Floral Design", icon: iconFloral },
  { value: "catering", label: "Catering & Culinary", icon: iconCatering },
  { value: "entertainment", label: "Entertainment & Music", icon: iconEntertainment },
  { value: "decor", label: "Event Styling & Decor", icon: iconDecor },
  { value: "rentals", label: "Furniture & Rentals", icon: iconRentals },
  { value: "lighting", label: "Lighting & AV", icon: iconLighting },
  { value: "stationery", label: "Stationery & Print", icon: iconStationery },
  { value: "fashion", label: "Fashion & Styling", icon: iconFashion },
  { value: "makeup", label: "Hair & Makeup", icon: iconMakeup },
  { value: "venue", label: "Venue Partnership", icon: iconVenue },
  { value: "other", label: "Other Creative Service", icon: iconOtherCreative },
];

const collaborationTypes = [
  { value: "project", label: "Project-Based", description: "Work on specific events" },
  { value: "retainer", label: "Retainer Partnership", description: "Ongoing preferred vendor" },
  { value: "exclusive", label: "Exclusive Partnership", description: "Priority with exclusivity" },
  { value: "explore", label: "Let's Explore", description: "Open to options" },
];

// Step 1: Expertise
function StepExpertise() {
  const { data, updateData, setIsStepValid } = useConsultation();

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
        <Label className="text-base font-medium">What's your expertise? *</Label>
        <p className="text-sm text-muted-foreground">Select all that apply</p>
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
                  src={option.icon} 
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
        <Label className="text-base font-medium">What type of collaboration? *</Label>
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
        <h3 className="font-serif text-xl font-medium text-foreground">Your Application</h3>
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
          Continue on WhatsApp
        </h3>
        <p className="text-muted-foreground max-w-md mx-auto">
          Our Creative Director will review your profile and discuss collaboration opportunities.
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
    "Share your craft",
    "How shall we collaborate?",
    "Send via WhatsApp",
  ];

  const stepSubtitles = [
    "What magic do you bring to events?",
    "Let's find the right partnership model",
    "Review and connect with us",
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
