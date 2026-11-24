import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

type FieldProps = ComponentProps<"input"> & { label: string; name: string };

/** Labelled text input for forms (checkout, contact). */
export function Field({ label, name, className, ...props }: FieldProps) {
  const id = `field-${name}`;
  return (
    <div className={className}>
      <label htmlFor={id} className="type-eyebrow text-muted">
        {label}
      </label>
      <input
        id={id}
        name={name}
        className={cn(
          "type-body mt-2 block h-12 w-full border border-line bg-surface px-4 text-foreground outline-none transition-colors",
          "placeholder:text-subtle focus:border-foreground user-invalid:border-accent",
        )}
        {...props}
      />
    </div>
  );
}
