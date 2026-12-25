import { Link } from 'react-router-dom';
import { PageHeader } from '@/components/common/PageHeader';
import { Button } from '@/components/ui/button';
import { accountsEnabled } from '@/data/site';
import { templatePreview, templates } from '@/services/templateService';

export const AboutPage = () => (
  <>
    <PageHeader title="An invitation is the first moment of the party" />
    <div className="wrap grid items-center gap-14 lg:grid-cols-2">
      <div className="grid max-w-[62ch] gap-5 text-lg leading-relaxed text-ink-soft">
        <p>A toran is the garland of marigolds and mango leaves hung over a doorway to welcome guests. It is the first thing they see, and it tells them that something good is happening inside. A good invitation does the same.</p>
        <p>Long before the lights go up, someone opens a card and starts looking forward to it. Toran Cards exists to make that card easy to get right.</p>
        <p>We draw our own artwork. The marigolds, the peonies, the mandalas and the slightly smug dinosaur were all made for this site, and all {templates.length} templates are built from them. You can recolour a single petal if that is what the day needs.</p>
        <p>We also care about where celebrations come from. A haldi, a griha pravesh and a first birthday each have their own colours and customs, so each gets designs of its own rather than a borrowed one.</p>
        <p>{accountsEnabled ? 'The editor runs in your browser, with or without an account. Your guests’ names, your photos and your drafts are yours, and nobody else can open them.' : 'Everything runs in your browser. Your guests’ names, your photos and your drafts are yours, so they stay with you.'}</p>
        <div className="mt-3 flex flex-wrap gap-3"><Button asChild size="lg"><Link to="/templates">See the designs</Link></Button><Button asChild size="lg" variant="secondary"><Link to="/contact">Say hello</Link></Button></div>
      </div>
      <div className="grid grid-cols-3 items-center gap-4" aria-hidden>
        {['birthday-003', 'griha-pravesh-001', 'anniversary-002'].map((id, i) => <img key={id} src={templatePreview(id, 'small')} alt="" width={400} height={560} loading="lazy" className={`rounded-lg shadow-lift ${i === 1 ? '-translate-y-6' : 'translate-y-6'}`} />)}
      </div>
    </div>
  </>
);
