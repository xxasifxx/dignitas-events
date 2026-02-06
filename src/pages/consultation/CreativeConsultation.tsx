import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ConsultationProvider, useConsultation } from "@/contexts/ConsultationContext";
import { FormStepLayout } from "@/components/consultation/FormStepLayout";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

const stepLabels = ["Expertise", "Collaboration", "Send"];

const expertiseOptions = [
  { value: "photography", label: "Photography" },
  { value: "videography", label: "Videography" },
  { value: "floral", label: "Floral Design" },
  { value: "catering", label: "Catering & Culinary" },
  { value: "entertainment", label: "Entertainment & Music" },
  { value: "decor", label: "Event Styling & Decor" },
  { value: "rentals", label: "Furniture & Rentals" },
  { value: "lighting", label: "Lighting & AV" },
  { value: "stationery", label: "Stationery & Print" },
  { value: "fashion", label: "Fashion & Styling" },
  { value: "makeup", label: "Hair & Makeup" },
  { value: "venue", label: "Venue Partnership" },
  { value: "other", label: "Other Creative Service" },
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
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {expertiseOptions.map((option) => {
            const selected = data.expertise?.includes(option.value);
            return (
              <motion.button
                key={option.value}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => toggleExpertise(option.value)}
                className={cn(
                  "p-4 rounded-lg border text-center transition-all duration-300",
                  selected
                    ? "border-primary bg-primary/5"
                    : "border-border hover:border-primary/50"
                )}
              >
                <p className="font-medium text-foreground text-sm">{option.label}</p>
              </motion.button>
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
            <motion.button
              key={type.value}
              whileHover={{ x: 4 }}
              onClick={() => updateData({ collaborationType: type.value })}
              className={cn(
                "w-full p-5 rounded-lg border text-left transition-all duration-300",
                data.collaborationType === type.value
                  ? "border-primary bg-primary/5"
                  : "border-border hover:border-primary/50"
              )}
            >
              <p className="font-medium text-foreground">{type.label}</p>
              <p className="text-sm text-muted-foreground">{type.description}</p>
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
          <svg className="w-8 h-8 text-white" fill="currentColor" viewBox="0 0 24 24">
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
          </svg>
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
    
    const message = encodeURIComponent(
      `*Creative Partner Application*\n\n` +
      `*Expertise:* ${expertiseLabels}\n` +
      `*Collaboration:* ${collaborationLabel}\n` +
      `*Portfolio:* ${data.portfolioUrl || "Will share"}\n\n` +
      `I'd like to explore partnering with Dignitas.`
    );
    
    window.open(`https://wa.me/923091617191?text=${message}`, "_blank");
    
    setTimeout(() => {
      navigate("/consultation/thank-you");
    }, 500);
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
