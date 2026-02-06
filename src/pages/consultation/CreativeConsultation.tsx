import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ConsultationProvider, useConsultation } from "@/contexts/ConsultationContext";
import { FormStepLayout } from "@/components/consultation/FormStepLayout";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";

const stepLabels = [
  "About You",
  "Expertise",
  "Collaboration",
  "Contact",
];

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
  { value: "project", label: "Project-Based", description: "Work on specific events as needed" },
  { value: "retainer", label: "Retainer Partnership", description: "Ongoing preferred vendor relationship" },
  { value: "exclusive", label: "Exclusive Partnership", description: "Priority partnership with exclusivity" },
  { value: "explore", label: "Let's Explore", description: "Open to discussing options" },
];

// Step 1: About You
function StepAboutYou() {
  const { data, updateData, setIsStepValid } = useConsultation();

  useEffect(() => {
    setIsStepValid(!!data.firstName?.trim() && !!data.lastName?.trim());
  }, [data.firstName, data.lastName, setIsStepValid]);

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <Label htmlFor="firstName" className="text-base font-medium">First Name *</Label>
          <Input
            id="firstName"
            value={data.firstName}
            onChange={(e) => updateData({ firstName: e.target.value })}
            placeholder="Your first name"
            className="h-12"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="lastName" className="text-base font-medium">Last Name *</Label>
          <Input
            id="lastName"
            value={data.lastName}
            onChange={(e) => updateData({ lastName: e.target.value })}
            placeholder="Your last name"
            className="h-12"
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="companyName" className="text-base font-medium">
          Business / Brand Name
        </Label>
        <Input
          id="companyName"
          value={data.companyName || ""}
          onChange={(e) => updateData({ companyName: e.target.value })}
          placeholder="Your studio or business name"
          className="h-12"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="portfolioUrl" className="text-base font-medium">
          Portfolio / Website
        </Label>
        <Input
          id="portfolioUrl"
          type="url"
          value={data.portfolioUrl || ""}
          onChange={(e) => updateData({ portfolioUrl: e.target.value })}
          placeholder="https://yourportfolio.com"
          className="h-12"
        />
        <p className="text-sm text-muted-foreground">
          Instagram, Behance, or personal website
        </p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="eventSignificance" className="text-base font-medium">
          Tell us about yourself
        </Label>
        <Textarea
          id="eventSignificance"
          value={data.eventSignificance || ""}
          onChange={(e) => updateData({ eventSignificance: e.target.value })}
          placeholder="Share your creative journey, what inspires you, and what makes your work unique..."
          className="min-h-[120px] resize-none"
        />
      </div>
    </div>
  );
}

// Step 2: Expertise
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
        <Label htmlFor="additionalNotes" className="text-base font-medium">
          Years of Experience
        </Label>
        <Input
          id="additionalNotes"
          value={data.timeline || ""}
          onChange={(e) => updateData({ timeline: e.target.value })}
          placeholder="e.g., 5+ years"
          className="h-12"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="specialRequirements" className="text-base font-medium">
          Notable Projects or Clients
        </Label>
        <Textarea
          id="specialRequirements"
          value={data.specialRequirements || ""}
          onChange={(e) => updateData({ specialRequirements: e.target.value })}
          placeholder="Share some highlights from your portfolio..."
          className="min-h-[100px] resize-none"
        />
      </div>
    </div>
  );
}

// Step 3: Collaboration
function StepCollaboration() {
  const { data, updateData, setIsStepValid } = useConsultation();

  useEffect(() => {
    setIsStepValid(!!data.collaborationType);
  }, [data.collaborationType, setIsStepValid]);

  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <Label className="text-base font-medium">What type of collaboration interests you? *</Label>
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

      <div className="space-y-2">
        <Label htmlFor="budgetRange" className="text-base font-medium">
          Your typical project rate range
        </Label>
        <Input
          id="budgetRange"
          value={data.budgetRange || ""}
          onChange={(e) => updateData({ budgetRange: e.target.value })}
          placeholder="e.g., ₱50K - ₱150K per event"
          className="h-12"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="additionalNotes" className="text-base font-medium">
          What excites you about partnering with Dignitas?
        </Label>
        <Textarea
          id="additionalNotes"
          value={data.additionalNotes || ""}
          onChange={(e) => updateData({ additionalNotes: e.target.value })}
          placeholder="Tell us what draws you to our approach..."
          className="min-h-[100px] resize-none"
        />
      </div>
    </div>
  );
}

// Step 4: Contact
function StepContact() {
  const { data, updateData, setIsStepValid } = useConsultation();

  useEffect(() => {
    const isValid = 
      !!data.email.trim() &&
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email);
    setIsStepValid(isValid);
  }, [data.email, setIsStepValid]);

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <Label htmlFor="email" className="text-base font-medium">Email Address *</Label>
        <Input
          id="email"
          type="email"
          value={data.email}
          onChange={(e) => updateData({ email: e.target.value })}
          placeholder="your.email@example.com"
          className="h-12"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="phone" className="text-base font-medium">Phone / WhatsApp</Label>
        <Input
          id="phone"
          type="tel"
          value={data.phone}
          onChange={(e) => updateData({ phone: e.target.value })}
          placeholder="+63 917 123 4567"
          className="h-12"
        />
      </div>

      <div className="space-y-4">
        <Label className="text-base font-medium">Preferred Contact Method</Label>
        <RadioGroup
          value={data.preferredContact}
          onValueChange={(value) => updateData({ preferredContact: value as typeof data.preferredContact })}
          className="flex flex-wrap gap-4"
        >
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="email" id="contact-email" />
            <Label htmlFor="contact-email" className="cursor-pointer">Email</Label>
          </div>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="phone" id="contact-phone" />
            <Label htmlFor="contact-phone" className="cursor-pointer">Phone Call</Label>
          </div>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="whatsapp" id="contact-whatsapp" />
            <Label htmlFor="contact-whatsapp" className="cursor-pointer">WhatsApp</Label>
          </div>
        </RadioGroup>
      </div>

      <div className="space-y-4 pt-4 border-t border-border">
        <div className="flex items-start gap-3">
          <Checkbox
            id="whatsappOptIn"
            checked={data.whatsappOptIn}
            onCheckedChange={(checked) => updateData({ whatsappOptIn: checked as boolean })}
          />
          <Label htmlFor="whatsappOptIn" className="text-sm text-muted-foreground cursor-pointer leading-relaxed">
            Add me to the Dignitas creative community WhatsApp group
          </Label>
        </div>
      </div>

      <div className="p-6 rounded-lg bg-secondary/30 space-y-4">
        <h3 className="font-serif text-lg font-medium text-foreground">What Happens Next</h3>
        <p className="text-sm text-muted-foreground">
          Our Creative Director will review your profile and reach out within 48 hours to discuss potential collaboration opportunities.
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
    setTotalSteps(4);
  }, [setTotalSteps]);

  const stepTitles = [
    "Introduce yourself",
    "Share your craft",
    "How shall we collaborate?",
    "Let's connect",
  ];

  const stepSubtitles = [
    "We'd love to learn about you and your creative journey",
    "What magic do you bring to events?",
    "Let's find the right partnership model",
    "How can we reach you?",
  ];

  const handleSubmit = async () => {
    setIsSubmitting(true);
    const message = encodeURIComponent(
      `*New Creative Partner Application*\n\n` +
      `*Name:* ${data.firstName} ${data.lastName}\n` +
      `*Business:* ${data.companyName || "Independent"}\n` +
      `*Portfolio:* ${data.portfolioUrl || "Not provided"}\n` +
      `*Expertise:* ${data.expertise?.join(", ") || "N/A"}\n` +
      `*Experience:* ${data.timeline || "N/A"}\n` +
      `*Collaboration Type:* ${data.collaborationType}\n` +
      `*Rate Range:* ${data.budgetRange || "To discuss"}\n\n` +
      `*Email:* ${data.email}\n` +
      `*Phone:* ${data.phone || "Not provided"}\n` +
      `*Preferred Contact:* ${data.preferredContact}\n\n` +
      `*About:* ${data.eventSignificance || "N/A"}\n` +
      `*Notable Work:* ${data.specialRequirements || "N/A"}\n` +
      `*Interest in Dignitas:* ${data.additionalNotes || "N/A"}`
    );
    
    window.open(`https://wa.me/639171234567?text=${message}`, "_blank");
    
    setTimeout(() => {
      navigate("/consultation/thank-you");
    }, 500);
  };

  const renderStep = () => {
    switch (currentStep) {
      case 0: return <StepAboutYou />;
      case 1: return <StepExpertise />;
      case 2: return <StepCollaboration />;
      case 3: return <StepContact />;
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
