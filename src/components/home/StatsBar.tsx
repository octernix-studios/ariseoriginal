import { Container } from "@/components/ui/Container";
import { Icon } from "@/components/ui/Icon";
import { stats } from "@/data/home";

/** Four proof points under the hero: 2×2 on phones, one row with dividers on desktop. */
export function StatsBar() {
  return (
    <section aria-label="Why ARISE in numbers" className="bg-surface">
      <Container>
        <ul className="grid grid-cols-2 gap-x-4 gap-y-5 py-5 lg:grid-cols-4 lg:gap-0 lg:py-[1.0625rem]">
          {stats.map((s) => (
            <li key={s.label} className="flex items-center gap-3 lg:gap-5 lg:border-line lg:not-first:border-l lg:not-first:pl-6">
              <span className="grid size-10 shrink-0 place-items-center bg-background">
                <Icon name={s.icon} />
              </span>
              <div>
                <p className="type-stat">{s.value}</p>
                <p className="type-small text-muted lg:type-ui">{s.label}</p>
              </div>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
