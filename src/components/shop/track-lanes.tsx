// The bend of a running track with numbered lanes.
export function TrackLanes({ className }: { className?: string }) {
  const lanes = [0, 1, 2, 3, 4];
  return (
    <svg viewBox="0 0 400 300" preserveAspectRatio="xMaxYMax slice" aria-hidden="true" className={className}>
      {lanes.map((lane) => {
        const r = 270 - lane * 48;
        return (
          <path
            key={lane}
            d={`M 400 ${300 - r - 10} H ${330} A ${r} ${r} 0 0 0 ${330 - r} 290 V 320`}
            fill="none"
            stroke="white"
            strokeOpacity="0.75"
            strokeWidth="3"
          />
        );
      })}
      {lanes.slice(0, 4).map((lane) => (
        <text
          key={lane}
          x={330 - (270 - lane * 48) + 24}
          y="284"
          textAnchor="middle"
          fill="white"
          className="hidden font-heading text-[34px] font-extrabold lg:block"
        >
          {lane + 1}
        </text>
      ))}
    </svg>
  );
}
