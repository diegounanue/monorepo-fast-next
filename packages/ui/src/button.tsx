import type { ButtonHTMLAttributes, ReactNode } from "react";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  variant?: "primary" | "secondary";
}

export function Button({ children, variant = "primary", ...rest }: ButtonProps) {
  const background =
    variant === "primary" ? "var(--color-ink, #111827)" : "var(--color-surface, #ffffff)";
  const color =
    variant === "primary" ? "var(--color-surface, #ffffff)" : "var(--color-ink, #111827)";

  return (
    <button
      {...rest}
      style={{
        background,
        color,
        border: "1px solid var(--color-ink, #111827)",
        borderRadius: "6px",
        padding: "0.6rem 1.2rem",
        fontSize: "1rem",
        cursor: "pointer",
      }}
    >
      {children}
    </button>
  );
}
