import Link from "next/link";

type LogoSize = "sm" | "md" | "lg";

const SIZES: Record<LogoSize, string> = {
  sm: "text-lg",
  md: "text-xl",
  lg: "text-3xl",
};

export function Logo({ size = "md" }: { size?: LogoSize }) {
  return (
    <span
      className={`font-display font-semibold tracking-[-0.04em] text-ink ${SIZES[size]}`}
    >
      HootKa<span className="text-accent">.</span>
    </span>
  );
}

export function LogoLink({
  href = "/",
  size = "md",
}: {
  href?: string;
  size?: LogoSize;
}) {
  return (
    <Link
      href={href}
      aria-label="HootKa, ir al inicio"
      className="inline-flex transition-opacity hover:opacity-70"
    >
      <Logo size={size} />
    </Link>
  );
}
