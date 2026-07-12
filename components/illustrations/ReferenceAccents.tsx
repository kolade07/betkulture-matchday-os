type AccentProps = {
  className?: string;
};

export function StadiumEmptyStateIllustration({ className = "" }: AccentProps) {
  return (
    <svg aria-hidden="true" className={className} viewBox="0 0 520 190">
      <defs>
        <pattern height="10" id="dots" patternUnits="userSpaceOnUse" width="10">
          <circle cx="1" cy="1" fill="#f4d5b4" r="1" />
        </pattern>
      </defs>
      <rect fill="url(#dots)" height="190" opacity=".42" width="520" />
      <path d="M40 165c75-28 119 25 181 0 74-30 109 23 170-6 41-19 66-49 113-45v76H40z" fill="#f8eadb" />
      <path d="M167 125c18-34 155-34 184 0" stroke="#a8a29e" />
      <ellipse cx="260" cy="124" fill="none" rx="120" ry="34" stroke="#a8a29e" />
      <ellipse cx="260" cy="124" fill="none" rx="96" ry="24" stroke="#c7c0b8" />
      <path d="M173 125h174M184 145h152M205 100v45M315 100v45" stroke="#c7c0b8" />
      <path d="M240 50h40v24h-40zM260 74v25" fill="none" stroke="#8c857d" />
      <path d="M167 93v42M353 93v42M167 93l-20-8M353 93l20-8" stroke="#b4aea6" />
      <circle cx="318" cy="34" fill="#ff7900" opacity=".75" r="8" />
      <path d="M195 61c7-18 31-10 30 8 17-6 28 4 31 15M291 49c14-22 43-12 42 13 12-7 27-2 33 11" fill="none" stroke="#b4aea6" />
    </svg>
  );
}

export function TacticalPitchBackground({ className = "" }: AccentProps) {
  return (
    <svg aria-hidden="true" className={className} viewBox="0 0 620 210">
      <g fill="none" opacity=".45" stroke="#ff7900" strokeWidth="1">
        <rect height="130" rx="2" transform="rotate(18 365 40)" width="260" x="365" y="40" />
        <path d="M407 73l207 75M463 45l-46 128M519 64l-47 128M592 90l-47 128" />
        <circle cx="475" cy="111" r="27" transform="rotate(18 475 111)" />
        <path d="M350 103c-32-13-58-10-80 9M330 56c-28 14-43 32-46 55" />
      </g>
    </svg>
  );
}

export function PitchLineAccent({ className = "" }: AccentProps) {
  return (
    <svg aria-hidden="true" className={className} viewBox="0 0 520 180">
      <g fill="none" opacity=".35" stroke="#ff7900">
        <rect height="94" width="230" x="190" y="25" />
        <path d="M305 25v94M190 72h230M260 72a45 45 0 0 0 90 0M210 25v94M400 25v94" />
        <path d="M55 62h2M75 62h2M95 62h2M115 62h2M55 82h2M75 82h2M95 82h2M115 82h2" strokeWidth="3" />
      </g>
    </svg>
  );
}

export function ArticleTacticsAccent({ className = "" }: AccentProps) {
  return (
    <svg aria-hidden="true" className={className} viewBox="0 0 620 220">
      <g fill="none" opacity=".32" stroke="#ff7900">
        <rect height="70" transform="rotate(25 430 40)" width="180" x="430" y="40" />
        <circle cx="490" cy="95" r="42" />
        <path d="M392 147c34 0 68-20 93-60M343 124l14 14M360 121l-14 14M282 102h2M302 102h2M322 102h2M342 102h2M362 102h2M382 102h2" strokeWidth="2" />
      </g>
    </svg>
  );
}

export function WaveLineAccent({ className = "" }: AccentProps) {
  return (
    <svg aria-hidden="true" className={className} viewBox="0 0 520 260">
      <g fill="none" opacity=".28" stroke="#ff7900">
        {Array.from({ length: 7 }, (_, index) => (
          <path d={`M40 ${30 + index * 22}c90 50 155-50 250 0s155 50 220 0`} key={index} />
        ))}
      </g>
    </svg>
  );
}

export function CurvedQueueAccent({ className = "" }: AccentProps) {
  return (
    <svg aria-hidden="true" className={className} viewBox="0 0 480 220">
      <g fill="none" opacity=".3" stroke="#ff7900">
        <path d="M80 0c0 80 35 118 105 118s106 42 106 102" />
        <path d="M120 0c0 62 22 90 82 90s127 36 127 130" />
        <path d="M160 0c0 38 12 58 48 58s160 34 160 162" />
        <circle cx="190" cy="94" fill="#ff7900" r="5" />
      </g>
    </svg>
  );
}

export function LibraryLineAccent({ className = "" }: AccentProps) {
  return (
    <svg aria-hidden="true" className={className} viewBox="0 0 520 180">
      <g fill="none" opacity=".25" stroke="#ff7900">
        {Array.from({ length: 12 }, (_, index) => (
          <path d={`M120 ${-80 + index * 15}c130 110 260 110 390 0`} key={index} />
        ))}
      </g>
    </svg>
  );
}
