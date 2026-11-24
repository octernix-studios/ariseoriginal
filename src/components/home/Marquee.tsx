import { WORDMARK_PATH } from "@/components/ui/logo-path";
import { marquee } from "@/data/home";

/** The "A" from the wordmark, used as the separator (same outline, viewBox cropped to the first letter). */
function LetterA() {
  return (
    <svg viewBox="0 0 162 160" fill="currentColor" aria-hidden className="h-6 w-auto shrink-0">
      <path d={WORDMARK_PATH} />
    </svg>
  );
}

/**
 * Scrolling announcement strip. The list renders twice so the loop is seamless;
 * the copy is aria-hidden and screen readers get the list once. Stops under reduced motion.
 */
export function Marquee() {
  const run = (hidden?: boolean) => (
    <ul aria-hidden={hidden} className="flex shrink-0 items-center">
      {marquee.map((text) => (
        <li key={text} className="type-feature flex items-center gap-10 pr-10 whitespace-nowrap">
          {text}
          <LetterA />
        </li>
      ))}
    </ul>
  );

  return (
    <section aria-label="ARISE promises" className="overflow-hidden bg-foreground py-4 text-inverse lg:py-[1.1rem]">
      <div className="flex w-max motion-safe:animate-marquee">
        {run()}
        {run(true)}
      </div>
    </section>
  );
}
