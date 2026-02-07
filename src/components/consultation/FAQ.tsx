import { motion } from "framer-motion";
import { useAnimation } from "@/contexts/AnimationContext";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const faqItems = [
  {
    question: "What is a 'Production Brief' and why does it matter?",
    answer: "Unlike typical event planners who work from vague notes, we create a detailed Production Brief—a comprehensive document that captures your vision, cultural requirements, vendor specifications, and timeline down to the minute. This eliminates miscommunication and ensures every stakeholder knows exactly what to deliver."
  },
  {
    question: "How does Dignitas handle cultural and family traditions?",
    answer: "We invest time in understanding your family's unique customs, religious requirements, and cultural nuances before any planning begins. Whether it's a mehndi ceremony, a traditional baraat, or multi-day wedding celebrations, we ensure every tradition is honored with authenticity and respect."
  },
  {
    question: "What does 'Zero Friction' actually mean?",
    answer: "It means you never have to chase vendors, mediate conflicts, or worry about logistics. We handle all coordination, payments, and problem-solving behind the scenes. On your event day, you're a guest at your own celebration—fully present, not stressed."
  },
  {
    question: "How is Dignitas different from other event managers?",
    answer: "Most event managers are logistics coordinators. We're experience architects. We combine cultural sensitivity, precision planning (through our Production Brief methodology), and premium vendor relationships to create events that feel effortless yet extraordinary. We also maintain complete transparency—you always know where your budget is going."
  },
  {
    question: "What types of events does Dignitas specialize in?",
    answer: "We excel at heritage celebrations (weddings, engagements, milestone birthdays), corporate events (launches, galas, conferences), and curated experiences (intimate dinners, surprise celebrations). Each category has its own dedicated team with specialized expertise."
  },
  {
    question: "How early should I start planning with Dignitas?",
    answer: "For large celebrations like weddings, we recommend 6-12 months. Corporate events typically need 2-4 months. However, we've successfully executed exceptional events in shorter timeframes when needed—our network and systems allow for rapid mobilization."
  }
];

export function FAQ() {
  const { shouldAnimate } = useAnimation();

  return (
    <section className="py-24 px-6">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <motion.div 
          className="text-center mb-12 space-y-4"
          initial={shouldAnimate ? { opacity: 0, y: 20 } : false}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <h2 className="font-serif text-3xl md:text-4xl font-medium text-foreground">
            Questions You Might Have
          </h2>
          <p className="text-muted-foreground">
            Understanding what sets a Dignitas event apart
          </p>
        </motion.div>

        {/* FAQ Accordion */}
        <motion.div
          initial={shouldAnimate ? { opacity: 0, y: 20 } : false}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          <Accordion type="single" collapsible className="space-y-4">
            {faqItems.map((item, index) => (
              <AccordionItem 
                key={index} 
                value={`item-${index}`}
                className="border border-border rounded-xl px-6 data-[state=open]:bg-secondary/30 transition-colors"
              >
                <AccordionTrigger className="text-left font-medium text-foreground hover:no-underline py-5">
                  {item.question}
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground pb-5 leading-relaxed">
                  {item.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </motion.div>
      </div>
    </section>
  );
}
