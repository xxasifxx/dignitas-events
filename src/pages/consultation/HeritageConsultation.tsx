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
import { sendToWhatsApp } from "@/lib/whatsapp";

// Import significance icons
import iconSparkle from "@/assets/icons/icon-sparkle.png";
import iconTradition from "@/assets/icons/icon-tradition.png";
import iconMilestone from "@/assets/icons/icon-milestone.png";
import iconReunion from "@/assets/icons/icon-reunion.png";
import iconGift from "@/assets/icons/icon-gift.png";
import iconTribute from "@/assets/icons/icon-tribute.png";
import iconChapter from "@/assets/icons/icon-chapter.png";

// Import event type icons
import iconWedding from "@/assets/icons/icon-wedding.png";
import iconEngagement from "@/assets/icons/icon-engagement.png";
import iconAnniversary from "@/assets/icons/icon-anniversary.png";
import iconBirthday from "@/assets/icons/icon-birthday.png";
import iconFamily from "@/assets/icons/icon-family.png";
import iconCultural from "@/assets/icons/icon-cultural.png";
import iconMemorial from "@/assets/icons/icon-memorial.png";
import iconOtherEvent from "@/assets/icons/icon-other-event.png";
// Step Labels for Heritage Gate
const stepLabels = [
  "Your Story",
  "Event Details",
  "Your Vision",
  "Send",
];

// Event type options for Heritage Gate
const eventTypes = [
  { value: "wedding", label: "Wedding", description: "A celebration of love and union", icon: iconWedding },
  { value: "engagement", label: "Engagement", description: "The beautiful beginning of forever", icon: iconEngagement },
  { value: "anniversary", label: "Anniversary", description: "Honoring years of togetherness", icon: iconAnniversary },
  { value: "milestone-birthday", label: "Milestone Birthday", description: "50th, 60th, 70th and beyond", icon: iconBirthday },
  { value: "family-reunion", label: "Family Reunion", description: "Gathering generations together", icon: iconFamily },
  { value: "cultural-ceremony", label: "Cultural Ceremony", description: "Traditions that define us", icon: iconCultural },
  { value: "memorial", label: "Memorial Celebration", description: "Honoring a cherished life", icon: iconMemorial },
  { value: "other", label: "Something Else", description: "Tell us about your vision", icon: iconOtherEvent },
];

// Significance options for quick selection
const significanceOptions = [
  { value: "first-time", label: "A first in our family", icon: iconSparkle },
  { value: "tradition", label: "Continuing a cherished tradition", icon: iconTradition },
  { value: "milestone", label: "A major milestone", icon: iconMilestone },
  { value: "reunion", label: "Bringing loved ones together", icon: iconReunion },
  { value: "surprise", label: "A surprise for someone special", icon: iconGift },
  { value: "tribute", label: "Honoring someone we love", icon: iconTribute },
  { value: "new-chapter", label: "Celebrating a new chapter", icon: iconChapter },
];

// Budget range options
const budgetRanges = [
  { value: "exploring", label: "Still Exploring", description: "Let's discuss what's possible" },
  { value: "modest", label: "Considered Investment", description: "₱500K - ₱1.5M" },
  { value: "significant", label: "Significant Investment", description: "₱1.5M - ₱3M" },
  { value: "premium", label: "Premium Experience", description: "₱3M - ₱5M" },
  { value: "unlimited", label: "No Constraints", description: "Vision-first approach" },
];

// Guest count options
const guestRanges = [
  { value: "intimate", label: "Intimate", description: "Under 50 guests" },
  { value: "small", label: "Small Gathering", description: "50-100 guests" },
  { value: "medium", label: "Medium", description: "100-200 guests" },
  { value: "large", label: "Grand Celebration", description: "200-400 guests" },
  { value: "grand", label: "Spectacular", description: "400+ guests" },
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
          <Label className="text-base font-medium">
            What makes this moment special?
          </Label>
          <div className="flex flex-wrap gap-3">
            {significanceOptions.map((option) => {
              const selected = data.eventSignificance === option.value;
              return (
                <button
                  key={option.value}
                  onClick={() => updateData({ eventSignificance: selected ? "" : option.value })}
                  className={cn(
                    "px-4 py-3 rounded-full border text-sm transition-all duration-300 flex items-center gap-2",
                    "hover:border-primary/50 hover:bg-secondary/30",
                    selected
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border"
                  )}
                >
                  <img 
                    src={option.icon} 
                    alt="" 
                    className={cn(
                      "w-5 h-5 object-contain",
                      selected ? "brightness-0 invert" : ""
                    )} 
                  />
                  <span>{option.label}</span>
                </button>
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
            <button
              key={range.value}
              onClick={() => updateData({ guestCount: range.value })}
              className={cn(
                "p-4 rounded-lg border text-center transition-all duration-300",
                "hover:border-primary/50 hover:bg-secondary/30",
                data.guestCount === range.value
                  ? "border-primary bg-primary/5"
                  : "border-border"
              )}
            >
              <p className="font-medium text-foreground">{range.label}</p>
              <p className="text-sm text-muted-foreground">{range.description}</p>
            </button>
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
              <button
                key={tone.value}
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
                  "hover:border-primary/50 hover:bg-secondary/30",
                  selected
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border"
                )}
              >
                {tone.label}
              </button>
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
            <button
              key={range.value}
              onClick={() => updateData({ budgetRange: range.value })}
              className={cn(
                "w-full p-4 rounded-lg border text-left transition-all duration-300",
                "hover:border-primary/50 hover:bg-secondary/30 hover:translate-x-1",
                data.budgetRange === range.value
                  ? "border-primary bg-primary/5"
                  : "border-border"
              )}
            >
              <p className="font-medium text-foreground">{range.label}</p>
              <p className="text-sm text-muted-foreground">{range.description}</p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

// Step 4: Send via WhatsApp
function StepSend() {
  const { data, setIsStepValid } = useConsultation();

  useEffect(() => {
    setIsStepValid(true);
  }, [setIsStepValid]);

  const eventTypeLabel = eventTypes.find((t) => t.value === data.eventType)?.label || data.eventType;
  const significanceLabel = significanceOptions.find((s) => s.value === data.eventSignificance)?.label || data.eventSignificance;
  const guestLabel = guestRanges.find((g) => g.value === data.guestCount)?.label || data.guestCount;
  const budgetLabel = budgetRanges.find((b) => b.value === data.budgetRange)?.label || "To discuss";

  return (
    <div className="space-y-8">
      {/* Summary */}
      <div className="p-6 rounded-lg bg-secondary/30 space-y-4">
        <h3 className="font-serif text-xl font-medium text-foreground">Your Consultation Summary</h3>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-muted-foreground">Event</p>
            <p className="font-medium text-foreground">{eventTypeLabel}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Date</p>
            <p className="font-medium text-foreground">
              {data.eventDate || "Flexible"} {data.eventDateFlexible && "(Flexible)"}
            </p>
          </div>
          <div>
            <p className="text-muted-foreground">Guests</p>
            <p className="font-medium text-foreground">{guestLabel || "TBD"}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Investment</p>
            <p className="font-medium text-foreground">{budgetLabel}</p>
          </div>
        </div>
        {significanceLabel && (
          <div className="pt-4 border-t border-border">
            <p className="text-muted-foreground text-sm">What makes it special</p>
            <p className="font-medium text-foreground">{significanceLabel}</p>
          </div>
        )}
      </div>

      {/* WhatsApp CTA */}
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
          Tap below to send your consultation details. We'll continue the conversation there and collect any additional information we need.
        </p>
      </div>

      <p className="text-sm text-center text-muted-foreground">
        Your consultation summary will be sent as a WhatsApp message
      </p>
    </div>
  );
}

// Main Heritage Consultation Component
function HeritageConsultationContent() {
  const navigate = useNavigate();
  const { currentStep, totalSteps, nextStep, prevStep, isStepValid, setTotalSteps, data } = useConsultation();
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    setTotalSteps(4);
  }, [setTotalSteps]);

  const stepTitles = [
    "Tell us about your celebration",
    "Let's get specific",
    "Paint us a picture",
    "Send via WhatsApp",
  ];

  const stepSubtitles = [
    "Every celebration tells a story. What's yours?",
    "Dates, guests, and practical details",
    "Share your vision and what matters most",
    "Review and continue the conversation",
  ];

  const handleSubmit = async () => {
    setIsSubmitting(true);
    
    const eventTypeLabel = eventTypes.find((t) => t.value === data.eventType)?.label || data.eventType;
    const significanceLabel = significanceOptions.find((s) => s.value === data.eventSignificance)?.label || "";
    const guestLabel = guestRanges.find((g) => g.value === data.guestCount)?.label || data.guestCount;
    const budgetLabel = budgetRanges.find((b) => b.value === data.budgetRange)?.label || "To discuss";
    
    const message = 
      `*Heritage Consultation Request*\n\n` +
      `*Event:* ${eventTypeLabel}\n` +
      `*Date:* ${data.eventDate || "Flexible"} ${data.eventDateFlexible ? "(Flexible)" : ""}\n` +
      `*Guests:* ${guestLabel}\n` +
      `*Investment:* ${budgetLabel}\n` +
      (significanceLabel ? `*Special because:* ${significanceLabel}\n` : "") +
      (data.emotionalTone ? `*Desired tone:* ${data.emotionalTone}\n` : "") +
      (data.familyTraditions ? `*Traditions:* ${data.familyTraditions}\n` : "") +
      `\nI'd like to discuss this celebration with Dignitas.`;
    
    await sendToWhatsApp({
      message,
      onSuccess: () => navigate("/consultation/thank-you"),
    });
  };

  const renderStep = () => {
    switch (currentStep) {
      case 0: return <StepYourStory />;
      case 1: return <StepEventDetails />;
      case 2: return <StepYourVision />;
      case 3: return <StepSend />;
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

export default function HeritageConsultation() {
  return (
    <ConsultationProvider>
      <HeritageConsultationContent />
    </ConsultationProvider>
  );
}
