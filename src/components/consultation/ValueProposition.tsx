import { motion } from "framer-motion";
import { useAnimation } from "@/contexts/AnimationContext";
import { Heart, Sparkles, Target } from "lucide-react";

const pillars = [
  {
    icon: Heart,
    title: "Cultural Authenticity",
    description: "We understand the traditions, family dynamics, and cultural nuances that make your celebration meaningful—not just an event, but a sacred moment."
  },
  {
    icon: Sparkles,
    title: "Zero Friction",
    description: "Every detail is handled with such precision that you can be fully present for your moment. The guaranteed absence of friction."
  },
  {
    icon: Target,
    title: "Vision-First Design",
    description: "Your ideas become a precise production brief, ensuring nothing is lost in translation from dream to reality."
  }
];

export function ValueProposition() {
  const { shouldAnimate } = useAnimation();

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: { duration: 0.5, ease: "easeOut" as const }
    }
  };

  return (
    <section className="py-24 px-6 bg-secondary/30">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <motion.div 
          className="text-center mb-16 space-y-4"
          initial={shouldAnimate ? { opacity: 0, y: 20 } : false}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <h2 className="font-serif text-3xl md:text-4xl font-medium text-foreground">
            Industrial Empathy. Flawless Execution.
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            The difference between an event and a legacy moment
          </p>
        </motion.div>

        {/* Pillars Grid */}
        <motion.div 
          className="grid grid-cols-1 md:grid-cols-3 gap-8"
          variants={shouldAnimate ? containerVariants : undefined}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
        >
          {pillars.map((pillar, index) => (
            <motion.div
              key={index}
              variants={shouldAnimate ? itemVariants : undefined}
              className="p-8 rounded-2xl bg-card border border-border hover:border-primary/30 transition-colors duration-300"
            >
              {/* Icon */}
              <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center mb-6">
                <pillar.icon className="w-7 h-7 text-primary" />
              </div>
              
              {/* Content */}
              <h3 className="font-serif text-xl font-medium text-foreground mb-3">
                {pillar.title}
              </h3>
              <p className="text-muted-foreground leading-relaxed">
                {pillar.description}
              </p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
