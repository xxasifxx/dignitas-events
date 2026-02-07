import { cn } from "@/lib/utils";

interface DignitasLogoProps {
  className?: string;
  showWordmark?: boolean;
}

export function DignitasLogo({ className, showWordmark = true }: DignitasLogoProps) {
  return (
    <svg
      viewBox="0 0 200 240"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("text-foreground", className)}
    >
      {/* Outer decorative corners - top left */}
      <g stroke="currentColor" strokeWidth="3" strokeLinecap="round">
        {/* Top left corner lines */}
        <line x1="30" y1="20" x2="30" y2="45" />
        <line x1="35" y1="20" x2="35" y2="40" />
        <line x1="40" y1="20" x2="40" y2="35" />
        
        {/* Top right corner lines */}
        <line x1="170" y1="20" x2="170" y2="45" />
        <line x1="165" y1="20" x2="165" y2="40" />
        <line x1="160" y1="20" x2="160" y2="35" />
        
        {/* Bottom left corner lines */}
        <line x1="30" y1="180" x2="30" y2="155" />
        <line x1="35" y1="180" x2="35" y2="160" />
        <line x1="40" y1="180" x2="40" y2="165" />
        
        {/* Bottom right corner lines */}
        <line x1="170" y1="180" x2="170" y2="155" />
        <line x1="165" y1="180" x2="165" y2="160" />
        <line x1="160" y1="180" x2="160" y2="165" />
        
        {/* Horizontal lines - top left */}
        <line x1="20" y1="30" x2="45" y2="30" />
        <line x1="20" y1="35" x2="40" y2="35" />
        <line x1="20" y1="40" x2="35" y2="40" />
        
        {/* Horizontal lines - top right */}
        <line x1="180" y1="30" x2="155" y2="30" />
        <line x1="180" y1="35" x2="160" y2="35" />
        <line x1="180" y1="40" x2="165" y2="40" />
        
        {/* Horizontal lines - bottom left */}
        <line x1="20" y1="170" x2="45" y2="170" />
        <line x1="20" y1="165" x2="40" y2="165" />
        <line x1="20" y1="160" x2="35" y2="160" />
        
        {/* Horizontal lines - bottom right */}
        <line x1="180" y1="170" x2="155" y2="170" />
        <line x1="180" y1="165" x2="160" y2="165" />
        <line x1="180" y1="160" x2="165" y2="160" />
      </g>

      {/* Outer square frame */}
      <rect
        x="45"
        y="45"
        width="110"
        height="110"
        stroke="currentColor"
        strokeWidth="3"
        fill="none"
      />

      {/* Outer diamond (rotated square) */}
      <rect
        x="100"
        y="22"
        width="110"
        height="110"
        stroke="currentColor"
        strokeWidth="3"
        fill="none"
        transform="rotate(45 100 100)"
      />

      {/* Inner square frame */}
      <rect
        x="60"
        y="60"
        width="80"
        height="80"
        stroke="currentColor"
        strokeWidth="3"
        fill="none"
      />

      {/* Inner diamond */}
      <rect
        x="100"
        y="43"
        width="80"
        height="80"
        stroke="currentColor"
        strokeWidth="3"
        fill="none"
        transform="rotate(45 100 100)"
      />

      {/* Center octagon/diamond with D */}
      <polygon
        points="100,58 127,73 142,100 127,127 100,142 73,127 58,100 73,73"
        stroke="currentColor"
        strokeWidth="3"
        fill="none"
      />

      {/* The D letter */}
      <text
        x="100"
        y="108"
        textAnchor="middle"
        dominantBaseline="middle"
        fill="currentColor"
        fontSize="36"
        fontFamily="Cormorant Garamond, Georgia, serif"
        fontWeight="500"
      >
        D
      </text>

      {/* DIGNITAS wordmark */}
      {showWordmark && (
        <text
          x="100"
          y="220"
          textAnchor="middle"
          fill="currentColor"
          fontSize="24"
          fontFamily="Cormorant Garamond, Georgia, serif"
          fontWeight="500"
          letterSpacing="0.15em"
        >
          DIGNITAS
        </text>
      )}
    </svg>
  );
}
