import type { ButtonHTMLAttributes, ReactNode } from "react";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  variant?: "primary" | "secondary";
}

export function Button({ children, variant = "primary", ...rest }: ButtonProps) {
  const background = variant === "primary" ? "#111827" : "#ffffff";
  const color = variant === "primary" ? "#ffffff" : "#111827";

  return (
    <button
      {...rest}
      style={{
        background,
        color,
        border: "1px solid #111827",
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
