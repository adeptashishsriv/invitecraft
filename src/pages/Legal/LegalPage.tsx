import { PageHeader } from '@/components/common/PageHeader';
import { site } from '@/data/site';

export interface LegalSection { title: string; paragraphs: string[] }

export const LegalPage = ({ title, intro, sections }: { title: string; intro: string; sections: LegalSection[] }) => (
  <>
    <PageHeader title={title}>{intro}</PageHeader>
    <div className="wrap">
      <p className="text-sm text-ink-soft">Last updated {site.legalUpdated}</p>
      <div className="mt-6 grid max-w-[70ch] gap-9">
        {sections.map((s) => (
          <section key={s.title}>
            <h2 className="text-xl font-semibold">{s.title}</h2>
            {s.paragraphs.map((p) => <p key={p} className="mt-3 leading-relaxed text-ink-soft">{p}</p>)}
          </section>
        ))}
      </div>
    </div>
  </>
);
