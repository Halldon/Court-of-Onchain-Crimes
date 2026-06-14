import Link from "next/link";
import { Scale } from "lucide-react";

type InfoSection = {
  title: string;
  body: string;
};

type SimpleInfoPageProps = {
  eyebrow: string;
  title: string;
  intro: string;
  sections: InfoSection[];
};

export function SimpleInfoPage({ eyebrow, title, intro, sections }: SimpleInfoPageProps) {
  return (
    <main className="min-h-screen bg-[#060a0f] p-4 text-[#f7f2e8] sm:p-6">
      <section className="court-shell mx-auto max-w-4xl overflow-hidden rounded-[9px]">
        <header className="border-b border-[#1d2a32] bg-[#070d14]/98 p-5">
          <div className="flex items-center gap-3">
            <Scale className="h-8 w-8 text-[var(--amber)]" />
            <div>
              <p className="text-xs font-black uppercase tracking-[0.16em] text-[var(--cyan)]">{eyebrow}</p>
              <h1 className="mt-1 text-3xl font-black sm:text-5xl">{title}</h1>
            </div>
          </div>
          <p className="mt-4 max-w-3xl text-sm leading-6 text-[#c3cfca]">{intro}</p>
        </header>

        <div className="space-y-4 p-5">
          {sections.map((section) => (
            <article key={section.title} className="court-panel rounded-[8px] p-4">
              <h2 className="text-lg font-black">{section.title}</h2>
              <p className="mt-2 text-sm leading-6 text-[#c3cfca]">{section.body}</p>
            </article>
          ))}
        </div>

        <footer className="flex flex-wrap gap-3 border-t border-[#1d2a32] p-5">
          <Link href="/" className="court-control">
            Courtroom
          </Link>
          <Link href="/trial" className="court-control">
            Trial
          </Link>
          <Link href="/setup" className="court-control">
            Setup
          </Link>
        </footer>
      </section>
    </main>
  );
}
