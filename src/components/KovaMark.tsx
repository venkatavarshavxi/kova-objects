interface KovaMarkProps {
  className?: string;
}

export function KovaMark({className = 'w-7 h-7'}: KovaMarkProps) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M7 2H25L30 7V25L25 30H7L2 25V7L7 2Z"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinejoin="round"
      />
      <path
        d="M11 8.5V23.5"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinecap="square"
      />
      <path
        d="M21.5 9L13.5 16L22 23.5"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinecap="square"
        strokeLinejoin="miter"
      />
    </svg>
  );
}
