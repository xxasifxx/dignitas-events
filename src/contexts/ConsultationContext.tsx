import { createContext, useContext, useState, useCallback, ReactNode } from "react";

export interface ConsultationData {
  // Gate type
  gateType: "heritage" | "professional" | "creative" | "experiential";
  
  // Contact Information
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  preferredContact: "email" | "phone" | "whatsapp";
  
  // Event Basics
  eventType: string;
  eventName?: string;
  eventDate?: string;
  eventDateFlexible: boolean;
  guestCount?: string;
  venueStatus: "have-venue" | "need-venue" | "exploring";
  venueDetails?: string;
  
  // Heritage-specific
  eventSignificance?: string;
  familyTraditions?: string;
  emotionalTone?: string;
  
  // Professional-specific
  companyName?: string;
  eventObjective?: string;
  industryType?: string;
  
  // Creative-specific
  portfolioUrl?: string;
  expertise?: string[];
  collaborationType?: string;
  
  // Experiential-specific
  experienceType?: string;
  groupSize?: string;
  timeframe?: string;
  
  // Vision & Preferences
  inspirationKeywords?: string[];
  colorPreferences?: string[];
  stylePreference?: string;
  moodBoard?: string[];
  
  // Budget & Timeline
  budgetRange?: string;
  timeline?: string;
  
  // Additional Details
  specialRequirements?: string;
  culturalConsiderations?: string;
  additionalNotes?: string;
  
  // Consent
  marketingOptIn: boolean;
  whatsappOptIn: boolean;
}

const defaultData: ConsultationData = {
  gateType: "heritage",
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  preferredContact: "email",
  eventType: "",
  eventDateFlexible: false,
  venueStatus: "exploring",
  marketingOptIn: false,
  whatsappOptIn: false,
};

interface ConsultationContextType {
  data: ConsultationData;
  currentStep: number;
  totalSteps: number;
  updateData: (updates: Partial<ConsultationData>) => void;
  nextStep: () => void;
  prevStep: () => void;
  goToStep: (step: number) => void;
  resetForm: () => void;
  setTotalSteps: (steps: number) => void;
  isStepValid: boolean;
  setIsStepValid: (valid: boolean) => void;
}

const ConsultationContext = createContext<ConsultationContextType | undefined>(undefined);

export function ConsultationProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<ConsultationData>(defaultData);
  const [currentStep, setCurrentStep] = useState(0);
  const [totalSteps, setTotalSteps] = useState(5);
  const [isStepValid, setIsStepValid] = useState(false);

  const updateData = useCallback((updates: Partial<ConsultationData>) => {
    setData((prev) => ({ ...prev, ...updates }));
  }, []);

  const nextStep = useCallback(() => {
    setCurrentStep((prev) => Math.min(prev + 1, totalSteps - 1));
    setIsStepValid(false);
  }, [totalSteps]);

  const prevStep = useCallback(() => {
    setCurrentStep((prev) => Math.max(prev - 1, 0));
  }, []);

  const goToStep = useCallback((step: number) => {
    setCurrentStep(Math.max(0, Math.min(step, totalSteps - 1)));
  }, [totalSteps]);

  const resetForm = useCallback(() => {
    setData(defaultData);
    setCurrentStep(0);
    setIsStepValid(false);
  }, []);

  return (
    <ConsultationContext.Provider
      value={{
        data,
        currentStep,
        totalSteps,
        updateData,
        nextStep,
        prevStep,
        goToStep,
        resetForm,
        setTotalSteps,
        isStepValid,
        setIsStepValid,
      }}
    >
      {children}
    </ConsultationContext.Provider>
  );
}

export function useConsultation() {
  const context = useContext(ConsultationContext);
  if (!context) {
    throw new Error("useConsultation must be used within a ConsultationProvider");
  }
  return context;
}
