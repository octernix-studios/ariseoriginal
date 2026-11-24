import type { ReactNode } from "react";
import { Container } from "./Container";

type PageHeaderProps = { eyebrow: string; title: string; intro?: ReactNode; children?: ReactNode };

/** Title block at the top of inner pages (shop, about, policies…). "\n" in `title` breaks the line. */
export function PageHeader({ eyebrow, title, intro, children }: PageHeaderProps) {
  return (
    <header className="border-b border-line pt-10 pb-10 lg:pt-15 lg:pb-12">
      <Container>
        <p className="type-eyebrow text-muted">{eyebrow}</p>
        <h1 className="type-hero mt-3 whitespace-pre-line">{title}</h1>
        {intro && <div className="type-body mt-5 max-w-intro text-muted">{intro}</div>}
        {children}
      </Container>
    </header>
  );
}
