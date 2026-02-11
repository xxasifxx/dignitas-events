import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect, useCallback } from "react";

// Portfolio images
import event01 from "@/assets/portfolio/event-01.jpg";
import event02 from "@/assets/portfolio/event-02.jpg";
import event03 from "@/assets/portfolio/event-03.jpg";
import event04 from "@/assets/portfolio/event-04.jpg";
import event05 from "@/assets/portfolio/event-05.jpg";
import event06 from "@/assets/portfolio/event-06.jpg";
import event07 from "@/assets/portfolio/event-07.jpg";
import event08 from "@/assets/portfolio/event-08.jpg";
import event09 from "@/assets/portfolio/event-09.jpg";
import event10 from "@/assets/portfolio/event-10.jpg";

const portfolioImages = [
  event01, event02, event03, event04, event05,
  event06, event07, event08, event09, event10,
];

const SLIDE_DURATION = 5000;

export function WelcomeHero() {
  const [currentIndex, setCurrentIndex] = useState(0);

  const advance = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % portfolioImages.length);
  }, []);

  useEffect(() => {
    const timer = setInterval(advance, SLIDE_DURATION);
    return () => clearInterval(timer);
  }, [advance]);

  return (
    <section className="relative min-h-[85vh] flex flex-col items-center justify-center overflow-hidden">
      {/* Crossfading background images */}
      <div className="absolute inset-0">
        <AnimatePresence mode="popLayout">
          <motion.img
            key={currentIndex}
            src={portfolioImages[currentIndex]}
            alt="Dignitas Events portfolio"
            initial={{ opacity: 0, scale: 1.05 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.5, ease: "easeInOut" }}
            className="absolute inset-0 w-full h-full object-cover"
          />
        </AnimatePresence>

        {/* High-transparency overlay — lets the warmth bleed through */}
        <div className="absolute inset-0 bg-background/60 dark:bg-background/70" />

        {/* Gold-tinted vignette at edges */}
        <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-background/40" />
      </div>

      {/* Content */}
      <div className="relative z-10 max-w-4xl mx-auto text-center px-6 py-20">
        {/* Overline */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="text-caption mb-6"
        >
          <span className="italic">Dignitas</span> — Latin for standing, honor, the respect you've earned
        </motion.p>

        {/* Main headline */}
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="text-display mb-8"
        >
          Let's Create Something{" "}
          <span className="gradient-text-gold">Extraordinary</span>
        </motion.h1>

        {/* Subheadline */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="text-xl md:text-2xl text-muted-foreground font-light leading-relaxed max-w-2xl mx-auto mb-12"
        >
          Every remarkable event begins with understanding your vision.
          Share your story with us, and we'll bring it to life.
        </motion.p>

        {/* Decorative divider */}
        <motion.div
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: 0.8, delay: 0.6 }}
          className="divider-gold max-w-xs mx-auto mb-12"
        />

        {/* Film-reel dots indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.8 }}
          className="flex items-center justify-center gap-2 mb-8"
        >
          {portfolioImages.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrentIndex(i)}
              className={`w-2 h-2 rounded-full transition-all duration-500 ${
                i === currentIndex
                  ? "bg-primary w-6"
                  : "bg-primary/30 hover:bg-primary/50"
              }`}
              aria-label={`View image ${i + 1}`}
            />
          ))}
        </motion.div>

        {/* Scroll indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 1 }}
        >
          <p className="text-sm tracking-widest uppercase mb-4 text-muted-foreground">
            Choose Your Path
          </p>
          <button
            onClick={() => document.getElementById('gate-selection')?.scrollIntoView({ behavior: 'smooth' })}
            className="scroll-arrow cursor-pointer hover:scale-110 transition-transform focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 rounded-full p-2"
            aria-label="Scroll to gate selection"
          >
            <svg
              className="w-6 h-6 mx-auto text-primary/50"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
            </svg>
          </button>
        </motion.div>
      </div>
    </section>
  );
}
