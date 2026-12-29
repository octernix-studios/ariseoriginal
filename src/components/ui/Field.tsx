"use client";

import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";
import { useFieldError } from "@/lib/use-field-error";

type FieldProps = ComponentProps<"input"> & {
  label: string;
  name: string;
  /** Shown under the field when it's empty or wrong. */
  errorText: string;
};

/** Labelled text input with its error message, for forms (checkout, order tracking). */
export function Field({ label, name, errorText, className, ...props }: FieldProps) {
  const id = `field-${name}`;
  const { error, inputProps } = useFieldError(errorText);
  return (
    <div className={className}>
      <label htmlFor={id} className="type-eyebrow text-muted">
        {label}
      </label>
      <input
        id={id}
        name={name}
        aria-describedby={error && `${id}-error`}
        className={cn(
          "type-body mt-2 block h-12 w-full border bg-surface px-4 text-foreground outline-none transition-colors placeholder:text-subtle",
          error ? "border-accent" : "border-line focus:border-foreground",
        )}
        {...props}
        {...inputProps}
      />
      {error && (
        <p id={`${id}-error`} className="type-small mt-2 text-accent">
          {error}
        </p>
      )}
    </div>
  );
}
