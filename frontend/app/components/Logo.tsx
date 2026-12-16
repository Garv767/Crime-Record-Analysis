// frontend/app/components/Logo.tsx
// CRPA brand mark: an enforcement shield enclosing a pattern-analysis trend
// line. Flat two-tone (crimson field, light trace) — reads as a deliberate
// emblem, not a generic gradient badge.

export default function Logo({
  size = 32,
  className,
}: {
  size?: number;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role="img"
      aria-label="CRPA"
    >
      {/* Shield field */}
      <path
        d="M16 1.5l11.5 3.9a1.6 1.6 0 0 1 1.1 1.52v7.49c0 7.3-4.86 12.4-12.14 15.46a1.4 1.4 0 0 1-1.06 0C8.12 26.3 3.4 21.2 3.4 13.91V6.92A1.6 1.6 0 0 1 4.5 5.4L16 1.5z"
        fill="var(--accent)"
      />
      {/* Inner bevel */}
      <path
        d="M16 1.5l11.5 3.9a1.6 1.6 0 0 1 1.1 1.52v7.49c0 7.3-4.86 12.4-12.14 15.46a1.4 1.4 0 0 1-1.06 0C8.12 26.3 3.4 21.2 3.4 13.91V6.92A1.6 1.6 0 0 1 4.5 5.4L16 1.5z"
        stroke="#ffffff"
        strokeOpacity="0.18"
        strokeWidth="0.9"
      />
      {/* Pattern-analysis trend line */}
      <path
        d="M8.5 19.2l4.2-4.4 3.4 2.9 5.4-6.1"
        stroke="#ffffff"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Data nodes */}
      <circle cx="8.5" cy="19.2" r="1.5" fill="#ffffff" />
      <circle cx="21.5" cy="11.6" r="1.5" fill="#ffffff" />
    </svg>
  );
}
