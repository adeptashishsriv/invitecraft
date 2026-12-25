import { lazy, Suspense, useDeferredValue, useEffect, useId, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input, Label } from '@/components/ui/input';
import { loadTemplateDocument, templatePreview } from '@/services/templateService';
import type { CardDocument } from '@/types';

const TEMPLATE = 'wedding-001';
const Still = () => <img src={templatePreview(TEMPLATE)} alt="Elegant Floral Wedding invitation" width={750} height={1050} loading="lazy" className="w-full" />;
// Without the engine, for example after a new version was published, the picture stays.
const CardPreview = lazy(() => import('@/components/common/CardPreview').catch(() => ({ default: Still })));

/** A working slice of the editor: type a name and watch the card change. */
export function TryIt() {
  const ref = useRef<HTMLElement>(null);
  const [base, setBase] = useState<CardDocument | null>(null);
  const [bride, setBride] = useState('Priya');
  const [groom, setGroom] = useState('Rahul');
  const id = useId();

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      loadTemplateDocument(TEMPLATE).then(setBase, () => undefined);
    }, { rootMargin: '300px' });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const names = useDeferredValue({ bride, groom });
  const doc = base && {
    ...base,
    fields: base.fields.map((f) =>
      f.key === 'brideName' ? { ...f, value: names.bride } : f.key === 'groomName' ? { ...f, value: names.groom } : f),
  };

  return (
    <section ref={ref} className="mt-24 bg-linear-to-br from-ink to-[#1d5560] text-white">
      <div className="wrap grid items-center gap-12 py-16 md:grid-cols-2 lg:py-20">
        <div>
          <h2 className="font-display text-3xl leading-tight sm:text-[2.6rem]">Type a name. See the card.</h2>
          <p className="mt-4 max-w-[46ch] text-lg leading-relaxed text-white/80">This is the real editor engine at work. Put in your own names and watch the invitation follow along.</p>
          <div className="mt-8 grid max-w-md gap-4 sm:grid-cols-2">
            <div><Label htmlFor={`${id}-a`} className="text-white">First name</Label><Input id={`${id}-a`} value={bride} maxLength={40} onChange={(e) => setBride(e.target.value)} /></div>
            <div><Label htmlFor={`${id}-b`} className="text-white">Second name</Label><Input id={`${id}-b`} value={groom} maxLength={40} onChange={(e) => setGroom(e.target.value)} /></div>
          </div>
          <Button asChild size="lg" className="mt-7"><Link to={`/editor?template=${TEMPLATE}`}>Open this design</Link></Button>
        </div>
        <div className="mx-auto w-full max-w-sm overflow-hidden rounded-xl shadow-lift">
          {doc ? <Suspense fallback={<Still />}><CardPreview document={doc} width={750} label="Live preview of your invitation" /></Suspense> : <Still />}
        </div>
      </div>
    </section>
  );
}
