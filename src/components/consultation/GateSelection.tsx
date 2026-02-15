import { useNavigate } from "react-router-dom";
import { Heart, Briefcase, Palette, Compass } from "lucide-react";
import { GateCard } from "./GateCard";
import { openWhatsApp } from "@/lib/whatsapp";

// Import gate background images (WebP for better compression)
import heritageImage from "@/assets/gate-heritage.webp";
import professionalImage from "@/assets/gate-professional.webp";
import creativeImage from "@/assets/gate-creative.webp";
import experientialImage from "@/assets/gate-experiential.webp";

const gates = [
  {
    id: "heritage",
    title: "شادی اور تقریبات",
    subtitle: "Heritage",
    description:
      "Weddings, mehndi, nikkah, walima, anniversaries — هر تقریب آپ کی روایات کے مطابق۔",
    icon: Heart,
    path: "/consultation/heritage",
    backgroundImage: heritageImage,
  },
  {
    id: "professional",
    title: "کارپوریٹ ایونٹس",
    subtitle: "Professional",
    description:
      "Product launches, conferences, corporate dinners — نتائج پر مبنی، بے عیب execution۔",
    icon: Briefcase,
    path: "/consultation/professional",
    backgroundImage: professionalImage,
  },
  {
    id: "creative",
    title: "تخلیقی شراکت",
    subtitle: "Creative",
    description:
      "Photographers, decorators, vendors — ہماری ٹیم کا حصہ بنیں۔",
    icon: Palette,
    path: "/consultation/creative",
    backgroundImage: creativeImage,
  },
  {
    id: "experiential",
    title: "خاص تجربات",
    subtitle: "Experiential",
    description:
      "Curated dining, adventures, surprises — فوری منصوبہ بندی، یادگار لمحات۔",
    icon: Compass,
    path: "/consultation/experiential",
    backgroundImage: experientialImage,
  },
];

export function GateSelection() {
  const navigate = useNavigate();

  return (
    <section id="gate-selection" className="px-6 py-16 md:py-24">
      <div className="max-w-6xl mx-auto">
        {/* Section header */}
        <div className="text-center mb-16">
          <h2 className="text-subhead text-muted-foreground mb-4">
            آپ کس قسم کی تقریب کی تیاری کر رہے ہیں؟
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
              backgroundImage={gate.backgroundImage}
            />
          ))}
        </div>

        {/* Footer note */}
        <div className="text-center mt-16">
          <p className="text-sm text-muted-foreground">
            سمجھ نہیں آ رہی؟{" "}
            <button 
              onClick={() => openWhatsApp()}
              className="text-primary hover:underline underline-offset-4"
            >
              پہلے بات کریں
            </button>
          </p>
        </div>
      </div>
    </section>
  );
}
