import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ConsultationProvider, useConsultation } from "@/contexts/ConsultationContext";
import { FormStepLayout } from "@/components/consultation/FormStepLayout";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { sendToWhatsApp } from "@/lib/whatsapp";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";

// Import event type icons
import iconConference from "@/assets/icons/icon-conference.png";
import iconLaunch from "@/assets/icons/icon-launch.png";
import iconGala from "@/assets/icons/icon-gala.png";
import iconSeminar from "@/assets/icons/icon-seminar.png";
import iconTeam from "@/assets/icons/icon-team.png";
import iconClient from "@/assets/icons/icon-client.png";
import iconExecutive from "@/assets/icons/icon-executive.png";
import iconCorporate from "@/assets/icons/icon-corporate.png";

const stepLabels = ["Event", "Details", "Send"];

const eventTypes = [
  { value: "conference", label: "Conference", description: "Multi-day industry gatherings", icon: iconConference },
  { value: "product-launch", label: "Product Launch", description: "New product or service reveals", icon: iconLaunch },
  { value: "corporate-gala", label: "Corporate Gala", description: "Annual celebrations and awards", icon: iconGala },
  { value: "seminar", label: "Seminar/Workshop", description: "Educational or training sessions", icon: iconSeminar },
  { value: "team-building", label: "Team Building", description: "Employee engagement activities", icon: iconTeam },
  { value: "client-event", label: "Client Appreciation", description: "Relationship-building events", icon: iconClient },
  { value: "board-meeting", label: "Executive Meeting", description: "High-level strategic gatherings", icon: iconExecutive },
  { value: "other", label: "Other", description: "Custom corporate event", icon: iconCorporate },
];

const industries = [
  "Technology", "Finance", "Healthcare", "Real Estate", 
  "Manufacturing", "Hospitality", "Legal", "Government", "Other"
];

const guestRanges = [
  { value: "small", label: "Under 50" },
  { value: "medium", label: "50-150" },
  { value: "large", label: "150-300" },
  { value: "enterprise", label: "300+" },
];

const budgetRanges = [
  { value: "starter", label: "₱200K - ₱500K" },
  { value: "standard", label: "₱500K - ₱1.5M" },
  { value: "premium", label: "₱1.5M - ₱3M" },
  { value: "enterprise", label: "₱3M+" },
  { value: "discuss", label: "Prefer to discuss" },
];

// Step 1: Event Type
function StepEventType() {
  const { data, updateData, setIsStepValid } = useConsultation();

  useEffect(() => {
    setIsStepValid(!!data.eventType);
  }, [data.eventType, setIsStepValid]);

  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <Label className="text-base font-medium">What type of event? *</Label>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {eventTypes.map((type) => {
            const selected = data.eventType === type.value;
            return (
              <button
                key={type.value}
                onClick={() => updateData({ eventType: type.value })}
                className={cn(
                  "p-6 rounded-xl border text-left transition-all duration-300 ease-out",
                  "hover:-translate-y-0.5 hover:shadow-lg hover:border-primary/50",
                  selected
                    ? "border-primary bg-primary/5 shadow-md ring-1 ring-primary/20"
                    : "border-border bg-card"
                )}
              >
                <img 
                  src={type.icon} 
                  alt="" 
                  className="w-12 h-12 mb-4 object-contain"
                />
                <p className="font-medium text-foreground mb-1">{type.label}</p>
                <p className="text-sm text-muted-foreground">{type.description}</p>
              </button>
            );
          })}
        </div>
      </div>

      {data.eventType && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          className="space-y-4"
        >
          <Label className="text-base font-medium">Industry</Label>
          <div className="flex flex-wrap gap-2">
            {industries.map((industry) => (
              <button
                key={industry}
                onClick={() => updateData({ industryType: industry })}
                className={cn(
                  "px-4 py-2 rounded-full border text-sm transition-all duration-300",
                  "hover:border-primary/50 hover:bg-secondary/30",
                  data.industryType === industry
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border"
                )}
              >
                {industry}
              </button>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
}

// Step 2: Details
function StepDetails() {
  const { data, updateData, setIsStepValid } = useConsultation();

  useEffect(() => {
    setIsStepValid(!!data.guestCount);
  }, [data.guestCount, setIsStepValid]);

  return (
    <div className="space-y-10">
      <div className="space-y-2">
        <Label htmlFor="eventDate" className="text-base font-medium">
          Target Date
        </Label>
        <Input
          id="eventDate"
          type="date"
          value={data.eventDate || ""}
          onChange={(e) => updateData({ eventDate: e.target.value })}
          className="h-12"
        />
      </div>

      <div className="space-y-4">
        <Label className="text-base font-medium">Expected Attendees *</Label>
        <div className="flex flex-wrap gap-3">
          {guestRanges.map((range) => (
            <button
              key={range.value}
              onClick={() => updateData({ guestCount: range.value })}
              className={cn(
                "px-5 py-3 rounded-full border transition-all duration-300",
                "hover:border-primary/50 hover:bg-secondary/30",
                data.guestCount === range.value
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border"
              )}
            >
              {range.label}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        <Label className="text-base font-medium">Budget Range</Label>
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

  const eventTypeLabel = eventTypes.find((t) => t.value === data.eventType)?.label || data.eventType;

  return (
    <div className="space-y-8">
      <div className="p-6 rounded-lg bg-secondary/30 space-y-4">
        <h3 className="font-serif text-xl font-medium text-foreground">Your Request Summary</h3>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-muted-foreground">Event Type</p>
            <p className="font-medium text-foreground">{eventTypeLabel}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Industry</p>
            <p className="font-medium text-foreground">{data.industryType || "Not specified"}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Date</p>
            <p className="font-medium text-foreground">{data.eventDate || "Flexible"}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Attendees</p>
            <p className="font-medium text-foreground">{guestRanges.find(g => g.value === data.guestCount)?.label || data.guestCount}</p>
          </div>
          <div className="col-span-2">
            <p className="text-muted-foreground">Budget</p>
            <p className="font-medium text-foreground">{budgetRanges.find(b => b.value === data.budgetRange)?.label || "To discuss"}</p>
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
          Tap below to send your request. Our corporate events team will follow up promptly.
        </p>
      </div>
    </div>
  );
}

// Main Component
function ProfessionalConsultationContent() {
  const navigate = useNavigate();
  const { currentStep, totalSteps, nextStep, prevStep, isStepValid, setTotalSteps, data } = useConsultation();
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    setTotalSteps(3);
  }, [setTotalSteps]);

  const stepTitles = [
    "What type of corporate event?",
    "Key details",
    "Send via WhatsApp",
  ];

  const stepSubtitles = [
    "Select the format that fits your needs",
    "Help us understand the scope",
    "Review and continue the conversation",
  ];

  const handleSubmit = async () => {
    setIsSubmitting(true);
    
    const eventTypeLabel = eventTypes.find((t) => t.value === data.eventType)?.label || data.eventType;
    const budgetLabel = budgetRanges.find(b => b.value === data.budgetRange)?.label || "To discuss";
    
    const message = 
      `*Corporate Event Request*\n\n` +
      `*Event:* ${eventTypeLabel}\n` +
      `*Industry:* ${data.industryType || "Not specified"}\n` +
      `*Date:* ${data.eventDate || "Flexible"}\n` +
      `*Attendees:* ${data.guestCount}\n` +
      `*Budget:* ${budgetLabel}\n\n` +
      `I'd like to discuss this corporate event with Dignitas.`;
    
    await sendToWhatsApp({
      message,
      onSuccess: () => navigate("/consultation/thank-you"),
    });
  };

  const renderStep = () => {
    switch (currentStep) {
      case 0: return <StepEventType />;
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

export default function ProfessionalConsultation() {
  return (
    <ConsultationProvider>
      <ProfessionalConsultationContent />
    </ConsultationProvider>
  );
}
