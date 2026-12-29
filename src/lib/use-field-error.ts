"use client";

import { useState, type FocusEvent, type FormEvent } from "react";
import { toast } from "sonner";

/**
 * Shows our own message instead of the browser's validation bubble. The rules are still the normal
 * HTML ones (`required`, `type`, `pattern`). Spread `inputProps` on the input and render `error`.
 */
export function useFieldError(message: string) {
  const [invalid, setInvalid] = useState(false);

  return {
    error: invalid ? message : undefined,
    inputProps: {
      "aria-invalid": invalid || undefined,
      onInvalid: (e: FormEvent<HTMLInputElement>) => {
        e.preventDefault();
        setInvalid(true);
        // Once per submit: go to the first wrong field.
        const input = e.currentTarget;
        if (input.form?.querySelector("input:invalid") === input) {
          input.focus();
          const wrong = input.form.querySelectorAll("input:invalid").length;
          toast.error(wrong > 1 ? "Please check the highlighted fields." : message, { id: "form" });
        }
      },
      // A filled-in field is checked on leaving it; an error clears as soon as it's fixed.
      onBlur: (e: FocusEvent<HTMLInputElement>) => setInvalid(e.currentTarget.value !== "" && !e.currentTarget.validity.valid),
      onInput: (e: FormEvent<HTMLInputElement>) => {
        if (e.currentTarget.validity.valid) setInvalid(false);
      },
    },
  };
}
