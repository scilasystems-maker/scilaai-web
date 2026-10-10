type LogoProps = {
  className?: string;
};

// Logo provisional: el nombre en Sora. Para poner el logo definitivo basta
// con cambiar este archivo (por ejemplo, por un SVG).
export function Logo({ className = "" }: LogoProps) {
  return (
    <span
      className={`font-display text-lg leading-none font-semibold tracking-[-0.02em] text-blanco ${className}`}
    >
      Scila AI
    </span>
  );
}
