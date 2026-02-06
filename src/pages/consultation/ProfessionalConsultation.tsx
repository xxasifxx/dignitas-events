import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ConsultationProvider, useConsultation } from "@/contexts/ConsultationContext";
import { FormStepLayout } from "@/components/consultation/FormStepLayout";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { sendToWhatsApp } from "@/lib/whatsapp";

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
          <svg className="w-8 h-8 text-white" fill="currentColor" viewBox="0 0 24 24">
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
          </svg>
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
