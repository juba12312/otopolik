import Link from "next/link";

type LogoProps = {
  href?: string;
  size?: "sm" | "md" | "lg";
  variant?: "badge" | "header";
  className?: string;
  priority?: boolean;
  ariaLabel?: string;
};

const SIZE_CLASS = {
  sm: "text-lg",
  md: "text-2xl",
  lg: "text-4xl",
} as const;

export default function Logo({
  href = "/",
  size = "md",
  variant = "badge",
  className = "",
  ariaLabel,
}: LogoProps) {
  const content = (
    <span
      className={`site-wordmark inline-flex items-center whitespace-nowrap font-heading font-extrabold tracking-[-0.045em] ${
        variant === "header" ? "text-2xl sm:text-[1.75rem]" : SIZE_CLASS[size]
      }`}
    >
      OTO&nbsp;POLİK
    </span>
  );

  if (!href) {
    return <span className={className}>{content}</span>;
  }

  const defaultAriaLabel =
    href === "/admin" ? "OTO POLİK yönetim paneli" : "OTO POLİK ana sayfa";

  return (
    <Link
      href={href}
      className={`inline-flex min-h-11 shrink-0 items-center ${className}`}
      aria-label={ariaLabel ?? defaultAriaLabel}
    >
      {content}
    </Link>
  );
}
