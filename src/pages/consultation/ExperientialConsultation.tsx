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
  "Experience",
  "Details",
  "Contact",
];

const experienceTypes = [
  { value: "culinary", label: "Culinary Journey", description: "Private dining, chef's table, food tours" },
  { value: "cultural", label: "Cultural Immersion", description: "Art, history, local traditions" },
  { value: "adventure", label: "Adventure & Nature", description: "Outdoor activities, eco-experiences" },
  { value: "wellness", label: "Wellness Retreat", description: "Spa, meditation, rejuvenation" },
  { value: "celebration", label: "Intimate Celebration", description: "Birthday, proposal, anniversary" },
  { value: "surprise", label: "Surprise Experience", description: "Let us curate something special" },
  { value: "custom", label: "Custom Request", description: "Tell us your vision" },
];

const groupSizes = [
  { value: "solo", label: "Just Me" },
  { value: "couple", label: "Couple (2)" },
  { value: "small", label: "Small Group (3-6)" },
  { value: "medium", label: "Medium Group (7-12)" },
  { value: "large", label: "Large Group (12+)" },
];

const timeframes = [
  { value: "today", label: "Today / Tomorrow" },
  { value: "this-week", label: "This Week" },
  { value: "this-month", label: "This Month" },
  { value: "planning", label: "Still Planning" },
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
        <Label className="text-base font-medium">What kind of experience are you seeking? *</Label>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {experienceTypes.map((type) => (
            <motion.button
              key={type.value}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => updateData({ experienceType: type.value })}
              className={cn(
                "p-5 rounded-lg border text-left transition-all duration-300",
                data.experienceType === type.value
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

      {data.experienceType === "custom" && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          className="space-y-2"
        >
          <Label htmlFor="eventSignificance" className="text-base font-medium">
            Describe your ideal experience
          </Label>
          <Textarea
            id="eventSignificance"
            value={data.eventSignificance || ""}
            onChange={(e) => updateData({ eventSignificance: e.target.value })}
            placeholder="Tell us what you're dreaming of..."
            className="min-h-[100px] resize-none"
          />
        </motion.div>
      )}
    </div>
  );
}

// Step 2: Details
function StepDetails() {
  const { data, updateData, setIsStepValid } = useConsultation();

  useEffect(() => {
    setIsStepValid(!!data.groupSize && !!data.timeframe);
  }, [data.groupSize, data.timeframe, setIsStepValid]);

  const budgetRanges = [
    { value: "budget", label: "Budget-Friendly", description: "Under ₱10K" },
    { value: "moderate", label: "Moderate", description: "₱10K - ₱30K" },
    { value: "premium", label: "Premium", description: "₱30K - ₱75K" },
    { value: "luxury", label: "Luxury", description: "₱75K+" },
    { value: "flexible", label: "Flexible", description: "Depends on experience" },
  ];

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
        <Label className="text-base font-medium">When are you looking to experience this? *</Label>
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
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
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
          Any special requests or preferences?
        </Label>
        <Textarea
          id="specialRequirements"
          value={data.specialRequirements || ""}
          onChange={(e) => updateData({ specialRequirements: e.target.value })}
          placeholder="Dietary restrictions, accessibility needs, specific interests..."
          className="min-h-[100px] resize-none"
        />
      </div>
    </div>
  );
}

// Step 3: Contact
function StepContact() {
  const { data, updateData, setIsStepValid } = useConsultation();

  useEffect(() => {
    const isValid = 
      !!data.firstName.trim() && 
      (!!data.email.trim() || !!data.phone.trim());
    setIsStepValid(isValid);
  }, [data.firstName, data.email, data.phone, setIsStepValid]);

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <Label htmlFor="firstName" className="text-base font-medium">Your Name *</Label>
        <Input
          id="firstName"
          value={data.firstName}
          onChange={(e) => updateData({ firstName: e.target.value })}
          placeholder="What should we call you?"
          className="h-12"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="phone" className="text-base font-medium">WhatsApp / Phone *</Label>
        <Input
          id="phone"
          type="tel"
          value={data.phone}
          onChange={(e) => updateData({ phone: e.target.value })}
          placeholder="+63 917 123 4567"
          className="h-12"
        />
        <p className="text-sm text-muted-foreground">We'll reach out quickly via WhatsApp</p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="email" className="text-base font-medium">Email (optional)</Label>
        <Input
          id="email"
          type="email"
          value={data.email}
          onChange={(e) => updateData({ email: e.target.value })}
          placeholder="your.email@example.com"
          className="h-12"
        />
      </div>

      <div className="space-y-4">
        <Label className="text-base font-medium">Best way to reach you</Label>
        <RadioGroup
          value={data.preferredContact}
          onValueChange={(value) => updateData({ preferredContact: value as typeof data.preferredContact })}
          className="flex flex-wrap gap-4"
        >
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="whatsapp" id="contact-whatsapp" />
            <Label htmlFor="contact-whatsapp" className="cursor-pointer">WhatsApp</Label>
          </div>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="phone" id="contact-phone" />
            <Label htmlFor="contact-phone" className="cursor-pointer">Phone Call</Label>
          </div>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="email" id="contact-email" />
            <Label htmlFor="contact-email" className="cursor-pointer">Email</Label>
          </div>
        </RadioGroup>
      </div>

      <div className="p-6 rounded-lg bg-primary/5 border border-primary/20 space-y-4">
        <h3 className="font-serif text-lg font-medium text-foreground">Quick Response Guaranteed</h3>
        <p className="text-sm text-muted-foreground">
          Our concierge team will get back to you within 2 hours during business hours, or first thing tomorrow for late-night requests.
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
    "How can we reach you?",
  ];

  const stepSubtitles = [
    "Choose the experience that calls to you",
    "Help us tailor the perfect moment",
    "We'll be in touch shortly",
  ];

  const handleSubmit = async () => {
    setIsSubmitting(true);
    
    const experienceLabel = experienceTypes.find(t => t.value === data.experienceType)?.label || data.experienceType;
    
    const message = encodeURIComponent(
      `*New Experience Request*\n\n` +
      `*Experience:* ${experienceLabel}\n` +
      `*Group Size:* ${data.groupSize}\n` +
      `*When:* ${data.timeframe}\n` +
      `*Budget:* ${data.budgetRange || "Flexible"}\n\n` +
      `*Name:* ${data.firstName}\n` +
      `*Phone:* ${data.phone || "Not provided"}\n` +
      `*Email:* ${data.email || "Not provided"}\n` +
      `*Preferred Contact:* ${data.preferredContact}\n\n` +
      `*Custom Request:* ${data.eventSignificance || "N/A"}\n` +
      `*Special Needs:* ${data.specialRequirements || "None"}`
    );
    
    window.open(`https://wa.me/639171234567?text=${message}`, "_blank");
    
    setTimeout(() => {
      navigate("/consultation/thank-you");
    }, 500);
  };

  const renderStep = () => {
    switch (currentStep) {
      case 0: return <StepExperience />;
      case 1: return <StepDetails />;
      case 2: return <StepContact />;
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

export default function ExperientialConsultation() {
  return (
    <ConsultationProvider>
      <ExperientialConsultationContent />
    </ConsultationProvider>
  );
}
