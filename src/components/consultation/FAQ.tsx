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
    question: "What happens to my ideas in a consultation?",
    answer: "Nothing is lost. Every vision, every stray thought, every 'I once saw something like...' gets captured in your Production Brief—a comprehensive document that becomes your event's blueprint. We believe dreams don't need to be depreciated to become reality. Your initial vision isn't something to be 'managed down'—it's the foundation we build upon."
  },
  {
    question: "How do you handle impossible requests?",
    answer: "We don't start with 'no.' We start with 'let's understand what you're really asking for.' Often, the impossible is just the unexplored. Our network spans certified creatives, specialty vendors, and unconventional resources that let us say 'yes' more often than you'd expect. When something truly can't be done, we'll tell you—and offer three alternatives you hadn't considered."
  },
  {
    question: "What if my family has complicated dynamics?",
    answer: "Every family does. Part of our job is reading the room you haven't described yet—understanding who needs to feel honored, who needs space, and how to create a celebration where everyone feels seen. We've navigated joint families, blended families, and families with histories. Discretion isn't just a skill; it's a core value."
  },
  {
    question: "What's the Digital Vault?",
    answer: "Your memories shouldn't live in a WhatsApp group that gets archived. The Digital Vault is a permanent, secure archive of your event's visual legacy—every photo, video, and documentation organized, accessible, and designed to outlast your phone. It's your event's memory, preserved for generations."
  },
  {
    question: "What does 'Zero Friction' actually mean?",
    answer: "It means you never have to chase vendors, mediate conflicts, or worry about logistics. We handle all coordination, payments, and problem-solving behind the scenes. On your event day, you're a guest at your own celebration—fully present, not stressed. The guaranteed absence of friction isn't a tagline; it's our operational philosophy."
  },
  {
    question: "Why WhatsApp for consultation?",
    answer: "Because important conversations shouldn't feel like form submissions. We use WhatsApp to have a real dialogue, not just collect requirements. You can share inspiration photos, voice notes, or just think out loud. The initial form helps us understand your vision; WhatsApp helps us refine it together."
  },
  {
    question: "What is a Production Brief?",
    answer: "Unlike typical event planners who work from vague notes, we create a detailed Production Brief—a comprehensive document that captures your vision, cultural requirements, vendor specifications, and timeline down to the minute. This eliminates miscommunication and ensures every stakeholder knows exactly what to deliver. It's the document that makes 'Zero Friction' possible."
  },
  {
    question: "How early should I start planning?",
    answer: "For large celebrations like weddings, we recommend 6-12 months. Corporate events typically need 2-4 months. However, we've successfully executed exceptional events in shorter timeframes when needed—our network and systems allow for rapid mobilization. The sooner you start, the more options we can explore together."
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
            The Dignitas Difference
          </h2>
          <p className="text-muted-foreground">
            What sets a Dignitas event apart from the ordinary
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
