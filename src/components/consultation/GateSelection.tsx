import { useNavigate } from "react-router-dom";
import { Heart, Briefcase, Palette, Compass } from "lucide-react";
import { GateCard } from "./GateCard";

const gates = [
  {
    id: "heritage",
    title: "The Sanctuary",
    subtitle: "Heritage Gate",
    description:
      "For life's most treasured moments—weddings, anniversaries, and celebrations that honor your family's legacy. We'll take our time to understand every meaningful detail.",
    icon: Heart,
    path: "/consultation/heritage",
  },
  {
    id: "professional",
    title: "The Arsenal",
    subtitle: "Professional Gate",
    description:
      "For corporate events, product launches, and business gatherings that demand precision. A streamlined experience designed for efficiency and impact.",
    icon: Briefcase,
    path: "/consultation/professional",
  },
  {
    id: "creative",
    title: "The Canvas",
    subtitle: "Creative Gate",
    description:
      "For artists, vendors, and collaborators seeking to join our network. Share your vision and portfolio—let's explore how we can create together.",
    icon: Palette,
    path: "/consultation/creative",
  },
  {
    id: "experiential",
    title: "The Guided Moment",
    subtitle: "Experiential Gate",
    description:
      "For curated experiences and discovery—whether you're visiting or seeking something unique. Quick decisions, memorable outcomes.",
    icon: Compass,
    path: "/consultation/experiential",
  },
];

export function GateSelection() {
  const navigate = useNavigate();

  return (
    <section className="px-6 py-16 md:py-24">
      <div className="max-w-6xl mx-auto">
        {/* Section header */}
        <div className="text-center mb-16">
          <h2 className="text-subhead text-muted-foreground mb-4">
            What brings you to us today?
          </h2>
        </div>

        {/* Gate cards grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
          {gates.map((gate, index) => (
            <GateCard
              key={gate.id}
              title={gate.title}
              subtitle={gate.subtitle}
              description={gate.description}
              icon={gate.icon}
              delay={0.1 + index * 0.1}
              onClick={() => navigate(gate.path)}
            />
          ))}
        </div>

        {/* Footer note */}
        <div className="text-center mt-16">
          <p className="text-sm text-muted-foreground">
            Not sure which path is right for you?{" "}
            <button className="text-primary hover:underline underline-offset-4">
              Let's talk first
            </button>
          </p>
        </div>
      </div>
    </section>
  );
}
