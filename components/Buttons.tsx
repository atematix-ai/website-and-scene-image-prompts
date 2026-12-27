import type { ComponentProps, ReactNode } from "react";

type Variant = "primary" | "secondary" | "web" | "app" | "process";

const cls = (v: Variant, extra?: string) =>
  ["btn", `btn-${v}`, "t-btn", extra].filter(Boolean).join(" ");

function Inner({ variant, children }: { variant: Variant; children: ReactNode }) {
  if (variant === "web")
    return (
      <>
        <span className="ticks" aria-hidden="true">
          <i />
          <i />
          <i />
          <i />
        </span>
        <span>{children}</span>
      </>
    );
  if (variant === "process")
    return (
      <>
        <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <path
            d="M16.5 10a6.5 6.5 0 1 1-1.9-4.6"
            stroke="currentColor"
            strokeWidth="1.3"
            strokeLinecap="round"
          />
          <path d="M15.2 2.6v3.4h-3.4" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <span>{children}</span>
      </>
    );
  return <span>{children}</span>;
}

export function ButtonLink({
  variant = "primary",
  className,
  children,
  ...rest
}: ComponentProps<"a"> & { variant?: Variant }) {
  return (
    <a className={cls(variant, className)} {...rest}>
      <Inner variant={variant}>{children}</Inner>
    </a>
  );
}

export function Button({
  variant = "primary",
  className,
  children,
  type = "button",
  ...rest
}: ComponentProps<"button"> & { variant?: Variant }) {
  return (
    <button type={type} className={cls(variant, className)} {...rest}>
      <Inner variant={variant}>{children}</Inner>
    </button>
  );
}
