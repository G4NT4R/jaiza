import Link from "next/link";
import { clsx } from "clsx";

/** Jaiza symbol: a rounded mint tile (the card) holding one saffron stamp (the visit). */
export function JaizaMark({
  size = 36,
  className,
  tileColor = "#0D5C4B",
  dotColor = "#E8A33D",
  ready = false,
}: {
  size?: number;
  className?: string;
  tileColor?: string;
  dotColor?: string;
  ready?: boolean;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      role="img"
      aria-label="Jaiza"
      className={clsx("shrink-0", className)}
    >
      <rect x="1" y="1" width="38" height="38" rx="11.5" fill={tileColor} />
      <rect x="1.75" y="1.75" width="36.5" height="36.5" rx="10.75" stroke="rgba(255,255,255,0.16)" strokeWidth="1.5" />
      <circle cx="20" cy="20" r="7.4" fill={dotColor} />
      {ready ? <circle cx="30.2" cy="9.8" r="3.3" fill="#5B2A56" stroke="#FBF7F0" strokeWidth="1.4" /> : null}
    </svg>
  );
}

export function JaizaWordmark({
  tone = "dark",
  className,
}: {
  tone?: "dark" | "light";
  className?: string;
}) {
  return (
    <span
      className={clsx(
        "font-sans text-[1.42rem] leading-none font-extrabold tracking-[-0.045em]",
        tone === "light" ? "text-white" : "text-ink",
        className,
      )}
    >
      jaiza<span className="text-saffron">.</span>
    </span>
  );
}

export function JaizaLogo({
  href = "/",
  tone = "dark",
  size = 34,
  className,
}: {
  href?: string | null;
  tone?: "dark" | "light";
  size?: number;
  className?: string;
}) {
  const content = (
    <span className={clsx("inline-flex items-center gap-2.5", className)}>
      <JaizaMark size={size} />
      <JaizaWordmark tone={tone} />
    </span>
  );
  if (!href) return content;
  return (
    <Link href={href} aria-label="Jaiza — accueil" className="inline-flex rounded-xl focus-visible:outline-offset-4">
      {content}
    </Link>
  );
}
