import { cn } from "@/components/ui/cn";

/**
 * Le concept en un dessin : trois places occupées, une libre pour l'invité.
 */
export function Seats({ className }: { className?: string }) {
  const seats = [
    { label: "batterie", fill: "var(--tgl-mustard)" },
    { label: "basse", fill: "var(--tgl-cream)" },
    { label: "sax", fill: "var(--tgl-orange)" },
  ];
  return (
    <figure className={cn("flex flex-col gap-4", className)}>
      <svg viewBox="0 0 420 120" className="w-full max-w-md" role="img" aria-labelledby="seats-title">
        <title id="seats-title">Trois places occupées par le trio, une quatrième laissée libre pour un invité</title>
        {seats.map((s, i) => (
          <g key={s.label} transform={`translate(${50 + i * 105} 50)`}>
            <circle r="42" fill={s.fill} />
            <text
              y="5"
              textAnchor="middle"
              fontFamily="var(--font-dm-sans)"
              fontWeight="700"
              fontSize="15"
              fill="var(--tgl-ink)"
            >
              {s.label}
            </text>
          </g>
        ))}
        <g transform="translate(365 50)">
          <circle r="41" fill="none" stroke="var(--tgl-cream)" strokeWidth="2.5" strokeDasharray="7 7" className="seat-spin" />
          <text y="5" textAnchor="middle" fontFamily="var(--font-dm-sans)" fontWeight="700" fontSize="15" fill="var(--tgl-cream)">
            invité
          </text>
        </g>
      </svg>
      <figcaption className="text-sm text-cream-dim">La quatrième place change à chaque concert.</figcaption>
    </figure>
  );
}
