import { Download, FileImage, Languages, LockKeyhole, Printer, Type } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { CategoryCard } from '@/components/templates/CategoryCard';
import { SeasonBanner } from '@/components/templates/SeasonBanner';
import { TemplateGrid } from '@/components/templates/TemplateCard';
import { Accordion } from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import { faqs } from '@/data/faq';
import { accountsEnabled } from '@/data/site';
import { useSeason } from '@/hooks/useSeason';
import { categories, queryTemplates, templates } from '@/services/templateService';
import { HangingCards } from './HangingCards';
import { TryIt } from './TryIt';

const POPULAR = ['wedding', 'birthday', 'haldi', 'baby-shower', 'housewarming', 'engagement', 'christmas', 'new-year'];
const FEATURED = ['wedding-001', 'birthday-002', 'mehndi-001', 'wedding-003', 'housewarming-003', 'baby-shower-001', 'reception-001', 'party-002'];

const STEPS = [
  { title: 'Choose an invitation template', body: 'Search by occasion, colour or mood, or start with a blank card.' },
  { title: 'Customize text, colors, and images', body: 'Fill in the event details once and the whole card updates. Then change anything you like.' },
  { title: 'Download or share your invitation', body: 'Save a print-ready PDF or a picture, or send it straight from your phone.' },
];

const BENEFITS: { icon: ReactNode; title: string; body: string }[] = [
  { icon: <Printer />, title: 'Prints beautifully', body: 'PDFs keep text and artwork as vectors at the exact paper size, so nothing turns fuzzy.' },
  { icon: <LockKeyhole />, title: 'Private by design', body: accountsEnabled ? 'Without an account, photos and drafts stay in your browser. With one, only you can open them.' : 'Photos and drafts stay in your browser. There is no account and no upload.' },
  { icon: <Languages />, title: 'English and Devanagari', body: 'Five typefaces speak both, with conjuncts that survive all the way to print.' },
  { icon: <Type />, title: 'Names that fit', body: 'Long names shrink to stay on their line instead of spilling over the artwork.' },
  { icon: <FileImage />, title: 'Sizes that adapt', body: 'Move from 5 × 7 to A5 or square and corner artwork follows the corners.' },
  { icon: <Download />, title: 'Yours to keep', body: accountsEnabled ? 'Sign in with Google to save drafts and carry on from any device, or export a design file.' : 'Export an editable design file and pick it up later on another device.' },
];

const Section = ({ title, intro, action, children }: { title: string; intro?: string; action?: ReactNode; children: ReactNode }) => (
  <section className="wrap pt-24">
    <div className="mb-9 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h2 className="display text-3xl sm:text-[2.6rem]">{title}</h2>
        {intro && <p className="mt-3 max-w-[58ch] text-lg text-ink-soft">{intro}</p>}
      </div>
      {action}
    </div>
    {children}
  </section>
);

export function HomePage() {
  const featured = FEATURED.map((id) => templates.find((t) => t.id === id)).filter((t) => t !== undefined);
  const more = queryTemplates({}).filter((t) => !FEATURED.includes(t.id) && t.orientation === 'portrait').slice(0, 4);
  const season = useSeason();
  // The occasion of the moment comes first. The row keeps its length.
  const popular = season ? [season.category, ...POPULAR.filter((id) => id !== season.category)].slice(0, POPULAR.length) : POPULAR;
  return (
    <>
      <section className="overflow-hidden bg-linear-to-b from-blush via-white to-white pt-8 sm:pt-10">
        <div className="wrap text-center">
          <h1 className="display mx-auto text-[2.1rem] sm:text-[2.6rem] md:text-[clamp(1.9rem,4vw,3rem)] md:whitespace-nowrap">Create Beautiful Invitations for Every Occasion</h1>
          <p className="mx-auto mt-3 max-w-[54ch] text-lg leading-relaxed text-ink-soft lg:max-w-none">Choose a design, personalize your invitation, and download a beautiful printable card in minutes.</p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <Button asChild size="lg"><Link to="/templates">Explore Templates</Link></Button>
            <Button asChild size="lg" variant="secondary"><Link to="/editor">Create Invitation</Link></Button>
          </div>
        </div>
        <HangingCards season={season} />
      </section>

      {season && <div className="wrap pt-10"><SeasonBanner season={season} /></div>}

      <Section title="Popular categories" action={<Button asChild variant="secondary"><Link to="/categories">All {categories.length} categories</Link></Button>}>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {popular.map((id) => categories.find((c) => c.id === id)).filter((c) => c !== undefined).map((c) => <CategoryCard key={c.id} category={c} />)}
        </div>
      </Section>

      <Section title="Featured templates" intro="Every name, colour and flower on these cards can be changed." action={<Button asChild variant="secondary"><Link to="/templates">Browse all {templates.length}</Link></Button>}>
        <TemplateGrid templates={featured} />
      </Section>

      <TryIt />

      <Section title="How it works">
        <ol className="grid gap-5 md:grid-cols-3">
          {STEPS.map((s, i) => (
            <li key={s.title} className="rounded-card bg-mist p-7">
              <span className="font-display text-5xl text-rani" aria-hidden>{i + 1}</span>
              <h3 className="mt-4 text-xl font-semibold">{s.title}</h3>
              <p className="mt-2 leading-relaxed text-ink-soft">{s.body}</p>
            </li>
          ))}
        </ol>
      </Section>

      <Section title="Made for the day itself" intro="The small things that decide whether a card feels homemade or handmade.">
        <ul className="grid gap-x-10 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
          {BENEFITS.map((b) => (
            <li key={b.title} className="flex gap-4">
              <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-marigold-soft text-[#8a5200] [&_svg]:size-5.5">{b.icon}</span>
              <div><h3 className="text-lg font-semibold">{b.title}</h3><p className="mt-1 leading-relaxed text-ink-soft">{b.body}</p></div>
            </li>
          ))}
        </ul>
      </Section>

      <Section title="More to discover"><TemplateGrid templates={more} /></Section>

      <section className="wrap grid gap-10 pt-24 lg:grid-cols-[1fr_1.8fr]">
        <div>
          <h2 className="display text-3xl sm:text-[2.6rem]">Good to know</h2>
          <p className="mt-3 text-lg text-ink-soft">Something else on your mind? <Link to="/faq" className="font-semibold text-rani underline underline-offset-4">Read all the answers</Link></p>
        </div>
        <Accordion items={faqs.slice(0, 5)} />
      </section>
    </>
  );
}
