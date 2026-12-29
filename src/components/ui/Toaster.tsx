"use client";

import { Toaster as Sonner } from "sonner";
import { Icon } from "./Icon";

/**
 * Pop-up messages, in the site's own style. Call `toast.success("…")` or `toast.error("…")` from
 * "sonner" anywhere on the site. Toasts disappear, so anything about money or a wrong field must
 * also stay on the page.
 */
export function Toaster() {
  return (
    <Sonner
      // Just under the sticky header, so toasts never cover a form's button.
      position="top-right"
      offset={{ top: "7.5rem" }}
      mobileOffset={{ top: "6.5rem" }}
      duration={5000}
      closeButton
      icons={{
        success: <Icon name="check" />,
        error: <Icon name="alert" className="text-accent" />,
        info: <Icon name="alert" />,
        close: <Icon name="close" className="size-4" />,
      }}
      toastOptions={{
        unstyled: true,
        classNames: {
          toast:
            "flex w-(--width) items-center gap-3 border border-line border-l-[3px] border-l-foreground bg-surface py-4 pr-3 pl-4 text-foreground shadow-lg",
          error: "border-l-accent!",
          content: "min-w-0 flex-1",
          title: "type-small",
          actionButton: "type-small shrink-0 cursor-pointer font-semibold underline underline-offset-4",
          closeButton: "order-last grid size-8 shrink-0 cursor-pointer place-items-center text-muted hover:text-foreground",
        },
      }}
    />
  );
}
