type FlechaProps = {
  className?: string;
};

// Flecha diagonal (↗) de los botones. Va en SVG porque el carácter Unicode no
// está en los subconjuntos de fuente que servimos y saldría con la del sistema.
export function Flecha({ className = "" }: FlechaProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M4.5 11.5 11.5 4.5M5.5 4.5h6v6" />
    </svg>
  );
}
