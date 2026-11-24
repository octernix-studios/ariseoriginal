import { Logo } from "@/components/ui/Logo";
import { SunLoader } from "@/components/ui/SunLoader";

/**
 * Runs before the splash paints: shows it once per tab session, then hides it on reloads.
 * Wrapped in try/catch because sessionStorage can throw in private modes.
 */
const seenScript = `try{if(sessionStorage.getItem("arise-splash"))document.documentElement.classList.add("splash-seen");else sessionStorage.setItem("arise-splash","1")}catch(e){}`;

/**
 * First-visit intro: the turning sun over the wordmark, then a fade (about 1.4s in all).
 * The fade is pure CSS (`.splash` in globals.css), so the page is never stuck behind it.
 * The page content renders underneath, so SEO and the real page load are unaffected.
 */
export function Splash() {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: seenScript }} />
      <div aria-hidden className="splash fixed inset-0 z-[100] grid place-items-center bg-background text-foreground">
        <div className="flex flex-col items-center gap-6">
          <SunLoader className="size-16" />
          <Logo title={null} className="h-6 w-auto" />
        </div>
      </div>
    </>
  );
}
