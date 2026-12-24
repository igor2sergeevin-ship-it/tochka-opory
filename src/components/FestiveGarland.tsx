interface FestiveGarlandProps {
  enabled: boolean;
}

const BULB_CLASSES = ['b-gold', 'b-emerald', 'b-berry', 'b-gold', 'b-emerald'];

export function FestiveGarland({ enabled }: FestiveGarlandProps) {
  if (!enabled) return null;

  return (
    <div className="festive-garland" aria-hidden="true">
      <div className="garland-wire" />
      <div className="garland-bulbs">
        {Array.from({ length: 24 }, (_, i) => (
          <span
            key={i}
            className={`garland-bulb ${BULB_CLASSES[i % BULB_CLASSES.length]}`}
            style={{ animationDelay: `${(i % 6) * 0.45}s` }}
          />
        ))}
      </div>
    </div>
  );
}
