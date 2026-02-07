import { motion } from "framer-motion";

export function WelcomeHero() {
  return (
    <motion.section 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 1 }}
      className="relative min-h-[60vh] flex flex-col items-center justify-center text-center px-6 py-20"
    >
      {/* Decorative background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/5 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-accent/5 rounded-full blur-3xl" />
      </div>

      {/* Content */}
      <div className="relative z-10 max-w-4xl mx-auto">
        {/* Overline - Define Dignitas */}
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

        {/* Scroll indicator - clickable for smooth scroll */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.8 }}
          className="text-muted-foreground"
        >
          <p className="text-sm tracking-widest uppercase mb-4">
            Choose Your Path
          </p>
          {/* Bouncing arrow - clickable for smooth scroll to gates */}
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
    </motion.section>
  );
}
