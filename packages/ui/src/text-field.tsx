import type { InputHTMLAttributes } from "react";
import { useId } from "react";

export interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
}

export function TextField({ label, error, id, ...rest }: TextFieldProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const errorId = `${inputId}-error`;

  return (
    <div style={{ marginBottom: "1.25rem" }}>
      <label
        htmlFor={inputId}
        style={{
          display: "block",
          marginBottom: "0.375rem",
          fontSize: "0.875rem",
          fontWeight: 500,
          color: "var(--color-muted, #374151)",
        }}
      >
        {label}
      </label>
      <input
        {...rest}
        id={inputId}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        style={{
          border: `1px solid ${error ? "var(--products-error, #b91c1c)" : "var(--products-line, #d1d5db)"}`,
          borderRadius: "6px",
          padding: "0.6rem 0.75rem",
          fontSize: "1rem",
          width: "100%",
          background: "var(--products-surface, #ffffff)",
          color: "var(--products-ink, #111827)",
          boxSizing: "border-box",
        }}
      />
      {error ? (
        <p
          id={errorId}
          role="alert"
          style={{
            color: "var(--products-error, #b91c1c)",
            fontSize: "0.875rem",
            margin: "0.375rem 0 0",
          }}
        >
          {error}
        </p>
      ) : null}
    </div>
  );
}
