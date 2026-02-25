'use client';

interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg';
}

const SIZE_MAP = {
  sm: { svg: 'w-4 h-4', stroke: 3 },
  md: { svg: 'w-6 h-6', stroke: 3 },
  lg: { svg: 'w-10 h-10', stroke: 2.5 },
};

export default function LoadingSpinner({ size = 'md' }: LoadingSpinnerProps) {
  const { svg, stroke } = SIZE_MAP[size];
  const r = 20;
  const circumference = 2 * Math.PI * r;

  return (
    <span role="status" aria-label="Loading" className={`block shrink-0 ${svg} animate-spin`}>
      <svg viewBox="0 0 44 44" fill="none" xmlns="http://www.w3.org/2000/svg">
        {/* Track */}
        <circle
          cx="22" cy="22" r={r}
          strokeWidth={stroke}
          stroke="currentColor"
          strokeOpacity={0.15}
        />
        {/* Arc — 75% of circumference */}
        <circle
          cx="22" cy="22" r={r}
          strokeWidth={stroke}
          stroke="currentColor"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * 0.25}
          transform="rotate(-90 22 22)"
        />
      </svg>
    </span>
  );
}
