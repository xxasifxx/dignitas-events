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
  "Company",
  "Event",
  "Logistics",
  "Contact",
];

const eventTypes = [
  { value: "conference", label: "Conference", description: "Multi-day industry gatherings" },
  { value: "product-launch", label: "Product Launch", description: "New product or service reveals" },
  { value: "corporate-gala", label: "Corporate Gala", description: "Annual celebrations and awards" },
  { value: "seminar", label: "Seminar/Workshop", description: "Educational or training sessions" },
  { value: "team-building", label: "Team Building", description: "Employee engagement activities" },
  { value: "client-event", label: "Client Appreciation", description: "Relationship-building events" },
  { value: "board-meeting", label: "Executive Meeting", description: "High-level strategic gatherings" },
  { value: "other", label: "Other", description: "Custom corporate event" },
];

const industries = [
  "Technology", "Finance", "Healthcare", "Real Estate", 
  "Manufacturing", "Hospitality", "Legal", "Government", "Other"
];

// Step 1: Company Info
function StepCompanyInfo() {
  const { data, updateData, setIsStepValid } = useConsultation();

  useEffect(() => {
    setIsStepValid(!!data.companyName?.trim());
  }, [data.companyName, setIsStepValid]);

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <Label htmlFor="companyName" className="text-base font-medium">
          Company / Organization Name *
        </Label>
        <Input
          id="companyName"
          value={data.companyName || ""}
          onChange={(e) => updateData({ companyName: e.target.value })}
          placeholder="Your company name"
          className="h-12"
        />
      </div>

      <div className="space-y-4">
        <Label className="text-base font-medium">Industry</Label>
        <div className="flex flex-wrap gap-2">
          {industries.map((industry) => (
            <motion.button
              key={industry}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => updateData({ industryType: industry })}
              className={cn(
                "px-4 py-2 rounded-full border text-sm transition-all duration-300",
                data.industryType === industry
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border hover:border-primary/50"
              )}
            >
              {industry}
            </motion.button>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="eventObjective" className="text-base font-medium">
          Primary Objective
        </Label>
        <Textarea
          id="eventObjective"
          value={data.eventObjective || ""}
          onChange={(e) => updateData({ eventObjective: e.target.value })}
          placeholder="What do you want to achieve with this event? (e.g., launch product, celebrate milestones, strengthen team)"
          className="min-h-[100px] resize-none"
        />
      </div>
    </div>
  );
}

// Step 2: Event Type
function StepEventType() {
  const { data, updateData, setIsStepValid } = useConsultation();

  useEffect(() => {
    setIsStepValid(!!data.eventType);
  }, [data.eventType, setIsStepValid]);

  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <Label className="text-base font-medium">Type of Event *</Label>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {eventTypes.map((type) => (
            <motion.button
              key={type.value}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => updateData({ eventType: type.value })}
              className={cn(
                "p-5 rounded-lg border text-left transition-all duration-300",
                data.eventType === type.value
                  ? "border-primary bg-primary/5 shadow-soft"
                  : "border-border hover:border-primary/50 hover:bg-secondary/50"
              )}
            >
              <p className="font-medium text-foreground mb-1">{type.label}</p>
              <p className="text-sm text-muted-foreground">{type.description}</p>
            </motion.button>
          ))}
        </div>
      </div>

      {data.eventType && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          className="space-y-2"
        >
          <Label htmlFor="eventName" className="text-base font-medium">
            Event Name (if known)
          </Label>
          <Input
            id="eventName"
            value={data.eventName || ""}
            onChange={(e) => updateData({ eventName: e.target.value })}
            placeholder="e.g., Annual Leadership Summit 2025"
            className="h-12"
          />
        </motion.div>
      )}
    </div>
  );
}

// Step 3: Logistics
function StepLogistics() {
  const { data, updateData, setIsStepValid } = useConsultation();

  useEffect(() => {
    setIsStepValid(!!data.guestCount);
  }, [data.guestCount, setIsStepValid]);

  const guestRanges = [
    { value: "small", label: "Small", description: "Under 50" },
    { value: "medium", label: "Medium", description: "50-150" },
    { value: "large", label: "Large", description: "150-300" },
    { value: "enterprise", label: "Enterprise", description: "300+" },
  ];

  const budgetRanges = [
    { value: "starter", label: "Starter", description: "₱200K - ₱500K" },
    { value: "standard", label: "Standard", description: "₱500K - ₱1.5M" },
    { value: "premium", label: "Premium", description: "₱1.5M - ₱3M" },
    { value: "enterprise", label: "Enterprise", description: "₱3M+" },
    { value: "discuss", label: "Prefer to Discuss", description: "Let's talk budget" },
  ];

  return (
    <div className="space-y-10">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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
        <div className="space-y-2">
          <Label htmlFor="timeline" className="text-base font-medium">
            Planning Timeline
          </Label>
          <Input
            id="timeline"
            value={data.timeline || ""}
            onChange={(e) => updateData({ timeline: e.target.value })}
            placeholder="e.g., 3 months"
            className="h-12"
          />
        </div>
      </div>

      <div className="space-y-4">
        <Label className="text-base font-medium">Expected Attendees *</Label>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {guestRanges.map((range) => (
            <motion.button
              key={range.value}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => updateData({ guestCount: range.value })}
              className={cn(
                "p-4 rounded-lg border text-center transition-all duration-300",
                data.guestCount === range.value
                  ? "border-primary bg-primary/5"
                  : "border-border hover:border-primary/50"
              )}
            >
              <p className="font-medium text-foreground">{range.label}</p>
              <p className="text-sm text-muted-foreground">{range.description}</p>
            </motion.button>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        <Label className="text-base font-medium">Budget Range</Label>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {budgetRanges.map((range) => (
            <motion.button
              key={range.value}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => updateData({ budgetRange: range.value })}
              className={cn(
                "p-4 rounded-lg border text-center transition-all duration-300",
                data.budgetRange === range.value
                  ? "border-primary bg-primary/5"
                  : "border-border hover:border-primary/50"
              )}
            >
              <p className="font-medium text-foreground">{range.label}</p>
              <p className="text-sm text-muted-foreground">{range.description}</p>
            </motion.button>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="specialRequirements" className="text-base font-medium">
          Special Requirements
        </Label>
        <Textarea
          id="specialRequirements"
          value={data.specialRequirements || ""}
          onChange={(e) => updateData({ specialRequirements: e.target.value })}
          placeholder="AV requirements, dietary restrictions, accessibility needs, etc."
          className="min-h-[100px] resize-none"
        />
      </div>
    </div>
  );
}

// Step 4: Contact Info
function StepContactInfo() {
  const { data, updateData, setIsStepValid } = useConsultation();

  useEffect(() => {
    const isValid = 
      !!data.firstName.trim() && 
      !!data.lastName.trim() && 
      !!data.email.trim() &&
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email);
    setIsStepValid(isValid);
  }, [data.firstName, data.lastName, data.email, setIsStepValid]);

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
        <Label htmlFor="email" className="text-base font-medium">Work Email *</Label>
        <Input
          id="email"
          type="email"
          value={data.email}
          onChange={(e) => updateData({ email: e.target.value })}
          placeholder="you@company.com"
          className="h-12"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="phone" className="text-base font-medium">Phone Number</Label>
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
            Send me updates via WhatsApp
          </Label>
        </div>
      </div>

      <div className="p-6 rounded-lg bg-secondary/30 space-y-4">
        <h3 className="font-serif text-lg font-medium text-foreground">Ready to Submit</h3>
        <p className="text-sm text-muted-foreground">
          Our corporate events team will review your request and respond within 24 hours with a tailored proposal.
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
    setTotalSteps(4);
  }, [setTotalSteps]);

  const stepTitles = [
    "Tell us about your organization",
    "What type of event?",
    "Event logistics",
    "Your contact details",
  ];

  const stepSubtitles = [
    "Help us understand your business context",
    "Select the format that fits your needs",
    "Key details to get started",
    "How can we reach you?",
  ];

  const handleSubmit = async () => {
    setIsSubmitting(true);
    // Build WhatsApp message
    const message = encodeURIComponent(
      `*New Corporate Consultation Request*\n\n` +
      `*Company:* ${data.companyName || "N/A"}\n` +
      `*Industry:* ${data.industryType || "N/A"}\n` +
      `*Event Type:* ${data.eventType}\n` +
      `*Event Name:* ${data.eventName || "TBD"}\n` +
      `*Date:* ${data.eventDate || "Flexible"}\n` +
      `*Attendees:* ${data.guestCount}\n` +
      `*Budget:* ${data.budgetRange || "To discuss"}\n\n` +
      `*Contact:* ${data.firstName} ${data.lastName}\n` +
      `*Email:* ${data.email}\n` +
      `*Phone:* ${data.phone || "Not provided"}\n` +
      `*Preferred Contact:* ${data.preferredContact}\n\n` +
      `*Objective:* ${data.eventObjective || "N/A"}\n` +
      `*Requirements:* ${data.specialRequirements || "None specified"}`
    );
    
    window.open(`https://wa.me/639171234567?text=${message}`, "_blank");
    
    setTimeout(() => {
      navigate("/consultation/thank-you");
    }, 500);
  };

  const renderStep = () => {
    switch (currentStep) {
      case 0: return <StepCompanyInfo />;
      case 1: return <StepEventType />;
      case 2: return <StepLogistics />;
      case 3: return <StepContactInfo />;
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

export default function ProfessionalConsultation() {
  return (
    <ConsultationProvider>
      <ProfessionalConsultationContent />
    </ConsultationProvider>
  );
}
