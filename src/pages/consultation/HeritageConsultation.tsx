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

// Step Labels for Heritage Gate
const stepLabels = [
  "Your Story",
  "Event Details",
  "Your Vision",
  "Contact Info",
  "Review",
];

// Event type options for Heritage Gate
const eventTypes = [
  { value: "wedding", label: "Wedding", description: "A celebration of love and union" },
  { value: "engagement", label: "Engagement", description: "The beautiful beginning of forever" },
  { value: "anniversary", label: "Anniversary", description: "Honoring years of togetherness" },
  { value: "milestone-birthday", label: "Milestone Birthday", description: "50th, 60th, 70th and beyond" },
  { value: "family-reunion", label: "Family Reunion", description: "Gathering generations together" },
  { value: "cultural-ceremony", label: "Cultural Ceremony", description: "Traditions that define us" },
  { value: "memorial", label: "Memorial Celebration", description: "Honoring a cherished life" },
  { value: "other", label: "Something Else", description: "Tell us about your vision" },
];

// Significance options for quick selection
const significanceOptions = [
  { value: "first-time", label: "A first in our family", icon: "✨" },
  { value: "tradition", label: "Continuing a cherished tradition", icon: "🌿" },
  { value: "milestone", label: "A major milestone", icon: "🎯" },
  { value: "reunion", label: "Bringing loved ones together", icon: "💫" },
  { value: "surprise", label: "A surprise for someone special", icon: "🎁" },
  { value: "tribute", label: "Honoring someone we love", icon: "🕊️" },
  { value: "new-chapter", label: "Celebrating a new chapter", icon: "📖" },
];

// Step 1: Your Story
function StepYourStory() {
  const { data, updateData, setIsStepValid } = useConsultation();

  useEffect(() => {
    setIsStepValid(!!data.eventType);
  }, [data.eventType, setIsStepValid]);

  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <Label className="text-base font-medium">
          What occasion are we celebrating?
        </Label>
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
          className="space-y-4"
        >
          <Label className="text-base font-medium">
            What makes this moment special?
          </Label>
          <div className="flex flex-wrap gap-3">
            {significanceOptions.map((option) => {
              const selected = data.eventSignificance === option.value;
              return (
                <motion.button
                  key={option.value}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => updateData({ eventSignificance: selected ? "" : option.value })}
                  className={cn(
                    "px-4 py-3 rounded-full border text-sm transition-all duration-300 flex items-center gap-2",
                    selected
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border hover:border-primary/50"
                  )}
                >
                  <span>{option.icon}</span>
                  <span>{option.label}</span>
                </motion.button>
              );
            })}
          </div>
        </motion.div>
      )}
    </div>
  );
}

// Step 2: Event Details
function StepEventDetails() {
  const { data, updateData, setIsStepValid } = useConsultation();

  useEffect(() => {
    const isValid = !!data.guestCount;
    setIsStepValid(isValid);
  }, [data.guestCount, setIsStepValid]);

  const guestRanges = [
    { value: "intimate", label: "Intimate", description: "Under 50 guests" },
    { value: "small", label: "Small Gathering", description: "50-100 guests" },
    { value: "medium", label: "Medium", description: "100-200 guests" },
    { value: "large", label: "Grand Celebration", description: "200-400 guests" },
    { value: "grand", label: "Spectacular", description: "400+ guests" },
  ];

  return (
    <div className="space-y-10">
      {/* Date Selection */}
      <div className="space-y-4">
        <Label htmlFor="eventDate" className="text-base font-medium">
          When are you envisioning this celebration?
        </Label>
        <div className="flex flex-col md:flex-row gap-4">
          <Input
            id="eventDate"
            type="date"
            value={data.eventDate || ""}
            onChange={(e) => updateData({ eventDate: e.target.value })}
            className="flex-1"
          />
        </div>
        <div className="flex items-center gap-3">
          <Checkbox
            id="dateFlexible"
            checked={data.eventDateFlexible}
            onCheckedChange={(checked) =>
              updateData({ eventDateFlexible: checked as boolean })
            }
          />
          <Label htmlFor="dateFlexible" className="text-sm text-muted-foreground cursor-pointer">
            Our dates are flexible
          </Label>
        </div>
      </div>

      {/* Guest Count */}
      <div className="space-y-4">
        <Label className="text-base font-medium">
          How many guests are you expecting?
        </Label>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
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

      {/* Venue Status */}
      <div className="space-y-4">
        <Label className="text-base font-medium">
          What's your venue situation?
        </Label>
        <RadioGroup
          value={data.venueStatus}
          onValueChange={(value) => updateData({ venueStatus: value as typeof data.venueStatus })}
          className="space-y-3"
        >
          <div className="flex items-center space-x-3 p-4 rounded-lg border border-border hover:bg-secondary/50 transition-colors">
            <RadioGroupItem value="have-venue" id="have-venue" />
            <Label htmlFor="have-venue" className="flex-1 cursor-pointer">
              <span className="font-medium">We have a venue</span>
              <p className="text-sm text-muted-foreground">Our location is already secured</p>
            </Label>
          </div>
          <div className="flex items-center space-x-3 p-4 rounded-lg border border-border hover:bg-secondary/50 transition-colors">
            <RadioGroupItem value="need-venue" id="need-venue" />
            <Label htmlFor="need-venue" className="flex-1 cursor-pointer">
              <span className="font-medium">We need venue recommendations</span>
              <p className="text-sm text-muted-foreground">Help us find the perfect space</p>
            </Label>
          </div>
          <div className="flex items-center space-x-3 p-4 rounded-lg border border-border hover:bg-secondary/50 transition-colors">
            <RadioGroupItem value="exploring" id="exploring" />
            <Label htmlFor="exploring" className="flex-1 cursor-pointer">
              <span className="font-medium">Still exploring options</span>
              <p className="text-sm text-muted-foreground">We're open to suggestions</p>
            </Label>
          </div>
        </RadioGroup>
      </div>
    </div>
  );
}

// Step 3: Your Vision
function StepYourVision() {
  const { data, updateData, setIsStepValid } = useConsultation();

  useEffect(() => {
    setIsStepValid(true); // This step is optional
  }, [setIsStepValid]);

  const tones = [
    { value: "elegant", label: "Elegant & Refined" },
    { value: "romantic", label: "Romantic & Dreamy" },
    { value: "festive", label: "Festive & Joyful" },
    { value: "intimate", label: "Intimate & Personal" },
    { value: "grand", label: "Grand & Spectacular" },
    { value: "cultural", label: "Culturally Rich" },
    { value: "modern", label: "Modern & Chic" },
    { value: "natural", label: "Natural & Organic" },
  ];

  const budgetRanges = [
    { value: "exploring", label: "Still Exploring", description: "Let's discuss what's possible" },
    { value: "modest", label: "Considered Investment", description: "₱500K - ₱1.5M" },
    { value: "significant", label: "Significant Investment", description: "₱1.5M - ₱3M" },
    { value: "premium", label: "Premium Experience", description: "₱3M - ₱5M" },
    { value: "unlimited", label: "No Constraints", description: "Vision-first approach" },
  ];

  return (
    <div className="space-y-10">
      {/* Emotional Tone */}
      <div className="space-y-4">
        <Label className="text-base font-medium">
          What emotional tone do you envision?
        </Label>
        <p className="text-sm text-muted-foreground">Select all that resonate with you</p>
        <div className="flex flex-wrap gap-3">
          {tones.map((tone) => {
            const selected = data.emotionalTone?.includes(tone.value);
            return (
              <motion.button
                key={tone.value}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                  const current = data.emotionalTone || "";
                  const tones = current.split(",").filter(Boolean);
                  const updated = selected
                    ? tones.filter((t) => t !== tone.value)
                    : [...tones, tone.value];
                  updateData({ emotionalTone: updated.join(",") });
                }}
                className={cn(
                  "px-5 py-2.5 rounded-full border text-sm transition-all duration-300",
                  selected
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border hover:border-primary/50"
                )}
              >
                {tone.label}
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Family Traditions */}
      <div className="space-y-4">
        <Label htmlFor="traditions" className="text-base font-medium">
          Are there family or cultural traditions to incorporate?
        </Label>
        <Textarea
          id="traditions"
          placeholder="Share any traditions, customs, or special elements that are meaningful to your family..."
          value={data.familyTraditions || ""}
          onChange={(e) => updateData({ familyTraditions: e.target.value })}
          className="min-h-[100px] resize-none"
        />
      </div>

      {/* Budget Range */}
      <div className="space-y-4">
        <Label className="text-base font-medium">
          What investment are you considering?
        </Label>
        <p className="text-sm text-muted-foreground mb-4">
          This helps us tailor our recommendations appropriately
        </p>
        <div className="space-y-3">
          {budgetRanges.map((range) => (
            <motion.button
              key={range.value}
              whileHover={{ x: 4 }}
              onClick={() => updateData({ budgetRange: range.value })}
              className={cn(
                "w-full p-4 rounded-lg border text-left transition-all duration-300",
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
          <Label htmlFor="firstName" className="text-base font-medium">
            First Name *
          </Label>
          <Input
            id="firstName"
            value={data.firstName}
            onChange={(e) => updateData({ firstName: e.target.value })}
            placeholder="Your first name"
            className="h-12"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="lastName" className="text-base font-medium">
            Last Name *
          </Label>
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
        <Label htmlFor="email" className="text-base font-medium">
          Email Address *
        </Label>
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
        <Label htmlFor="phone" className="text-base font-medium">
          Phone Number
        </Label>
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
        <Label className="text-base font-medium">
          Preferred method of contact
        </Label>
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
            Send me updates via WhatsApp about my consultation and exclusive event insights
          </Label>
        </div>
        <div className="flex items-start gap-3">
          <Checkbox
            id="marketingOptIn"
            checked={data.marketingOptIn}
            onCheckedChange={(checked) => updateData({ marketingOptIn: checked as boolean })}
          />
          <Label htmlFor="marketingOptIn" className="text-sm text-muted-foreground cursor-pointer leading-relaxed">
            I'd like to receive occasional inspiration and updates from Dignitas
          </Label>
        </div>
      </div>
    </div>
  );
}

// Step 5: Review
function StepReview() {
  const { data, setIsStepValid } = useConsultation();

  useEffect(() => {
    setIsStepValid(true);
  }, [setIsStepValid]);

  const eventTypeLabel = eventTypes.find((t) => t.value === data.eventType)?.label || data.eventType;

  return (
    <div className="space-y-8">
      <div className="text-center mb-10">
        <p className="text-lg text-muted-foreground">
          Please review your consultation details before submitting
        </p>
      </div>

      {/* Summary Cards */}
      <div className="space-y-6">
        <div className="p-6 rounded-lg bg-secondary/30 space-y-4">
          <h3 className="font-serif text-xl font-medium text-foreground">Event Overview</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-muted-foreground">Event Type</p>
              <p className="font-medium text-foreground">{eventTypeLabel}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Date</p>
              <p className="font-medium text-foreground">
                {data.eventDate || "Flexible"} {data.eventDateFlexible && "(Flexible)"}
              </p>
            </div>
            <div>
              <p className="text-muted-foreground">Guest Count</p>
              <p className="font-medium text-foreground capitalize">{data.guestCount?.replace("-", " ") || "Not specified"}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Venue Status</p>
              <p className="font-medium text-foreground capitalize">{data.venueStatus.replace("-", " ")}</p>
            </div>
          </div>
          {data.eventSignificance && (
            <div className="pt-4 border-t border-border">
              <p className="text-muted-foreground text-sm mb-1">Significance</p>
              <p className="text-foreground">{data.eventSignificance}</p>
            </div>
          )}
        </div>

        <div className="p-6 rounded-lg bg-secondary/30 space-y-4">
          <h3 className="font-serif text-xl font-medium text-foreground">Your Vision</h3>
          <div className="space-y-4 text-sm">
            {data.emotionalTone && (
              <div>
                <p className="text-muted-foreground">Emotional Tone</p>
                <p className="font-medium text-foreground">
                  {data.emotionalTone.split(",").map((t) => t.replace("-", " ")).join(", ")}
                </p>
              </div>
            )}
            {data.familyTraditions && (
              <div>
                <p className="text-muted-foreground">Traditions & Customs</p>
                <p className="font-medium text-foreground">{data.familyTraditions}</p>
              </div>
            )}
            {data.budgetRange && (
              <div>
                <p className="text-muted-foreground">Investment Level</p>
                <p className="font-medium text-foreground capitalize">{data.budgetRange.replace("-", " ")}</p>
              </div>
            )}
          </div>
        </div>

        <div className="p-6 rounded-lg bg-secondary/30 space-y-4">
          <h3 className="font-serif text-xl font-medium text-foreground">Contact Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-muted-foreground">Name</p>
              <p className="font-medium text-foreground">{data.firstName} {data.lastName}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Email</p>
              <p className="font-medium text-foreground">{data.email}</p>
            </div>
            {data.phone && (
              <div>
                <p className="text-muted-foreground">Phone</p>
                <p className="font-medium text-foreground">{data.phone}</p>
              </div>
            )}
            <div>
              <p className="text-muted-foreground">Preferred Contact</p>
              <p className="font-medium text-foreground capitalize">{data.preferredContact}</p>
            </div>
          </div>
        </div>
      </div>

      <p className="text-sm text-center text-muted-foreground">
        By submitting, you agree to our terms of service and privacy policy.
      </p>
    </div>
  );
}

// Main Heritage Consultation Component
function HeritageConsultationContent() {
  const navigate = useNavigate();
  const { currentStep, totalSteps, nextStep, prevStep, isStepValid, data } = useConsultation();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const steps = [
    { title: "Your Story", subtitle: "Help us understand the heart of your celebration" },
    { title: "Event Details", subtitle: "The practical details that bring your vision to life" },
    { title: "Your Vision", subtitle: "Share your dreams and preferences with us" },
    { title: "Contact Information", subtitle: "How can we reach you to continue this conversation?" },
    { title: "Review & Submit", subtitle: "Let's make sure we captured everything perfectly" },
  ];

  const handleSubmit = async () => {
    setIsSubmitting(true);
    
    const eventTypeLabel = eventTypes.find((t) => t.value === data.eventType)?.label || data.eventType;
    
    const message = encodeURIComponent(
      `*New Heritage Consultation Request*\n\n` +
      `*Event Type:* ${eventTypeLabel}\n` +
      `*Date:* ${data.eventDate || "Flexible"} ${data.eventDateFlexible ? "(Flexible)" : ""}\n` +
      `*Guest Count:* ${data.guestCount || "Not specified"}\n` +
      `*Venue:* ${data.venueStatus?.replace("-", " ") || "Exploring"}\n` +
      `*Budget:* ${data.budgetRange?.replace("-", " ") || "To discuss"}\n\n` +
      `*Contact:* ${data.firstName} ${data.lastName}\n` +
      `*Email:* ${data.email}\n` +
      `*Phone:* ${data.phone || "Not provided"}\n` +
      `*Preferred Contact:* ${data.preferredContact}\n\n` +
      `*Significance:* ${data.eventSignificance || "N/A"}\n` +
      `*Emotional Tone:* ${data.emotionalTone || "N/A"}\n` +
      `*Traditions:* ${data.familyTraditions || "N/A"}`
    );
    
    window.open(`https://wa.me/639171234567?text=${message}`, "_blank");
    
    setTimeout(() => {
      navigate("/consultation/thank-you");
    }, 500);
  };

  const currentStepData = steps[currentStep];

  const renderStep = () => {
    switch (currentStep) {
      case 0:
        return <StepYourStory />;
      case 1:
        return <StepEventDetails />;
      case 2:
        return <StepYourVision />;
      case 3:
        return <StepContactInfo />;
      case 4:
        return <StepReview />;
      default:
        return null;
    }
  };

  return (
    <FormStepLayout
      currentStep={currentStep}
      totalSteps={totalSteps}
      stepLabels={stepLabels}
      title={currentStepData.title}
      subtitle={currentStepData.subtitle}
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

export default function HeritageConsultation() {
  return (
    <ConsultationProvider>
      <HeritageConsultationContent />
    </ConsultationProvider>
  );
}
