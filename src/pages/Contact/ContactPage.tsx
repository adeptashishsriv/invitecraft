import { Copy, Mail } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/common/PageHeader';
import { Button } from '@/components/ui/button';
import { Input, Label, Textarea } from '@/components/ui/input';
import { site } from '@/data/site';

export function ContactPage() {
  const [form, setForm] = useState({ name: '', subject: '', message: '' });
  const set = (patch: Partial<typeof form>) => setForm((f) => ({ ...f, ...patch }));
  const body = `${form.message}\n\n${form.name}`.trim();

  const submit = (e: FormEvent) => {
    e.preventDefault();
    window.location.href = `mailto:${site.contactEmail}?subject=${encodeURIComponent(form.subject)}&body=${encodeURIComponent(body)}`;
  };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`${form.subject}\n\n${body}`);
      toast.success('Message copied');
    } catch {
      toast.error('Your browser blocked copying. Select the text and copy it instead.');
    }
  };

  return (
    <>
      <PageHeader title="We would love to hear from you">Tell us about a missing occasion, a card that printed oddly, or one you are proud of.</PageHeader>
      <div className="wrap grid gap-12 lg:grid-cols-[1.4fr_1fr]">
        <form onSubmit={submit} className="grid gap-5 rounded-card border p-6 sm:p-8">
          <div className="grid gap-5 sm:grid-cols-2">
            <div><Label htmlFor="c-name">Your name</Label><Input id="c-name" required autoComplete="name" value={form.name} onChange={(e) => set({ name: e.target.value })} /></div>
            <div><Label htmlFor="c-subject">Subject</Label><Input id="c-subject" required value={form.subject} onChange={(e) => set({ subject: e.target.value })} /></div>
          </div>
          <div><Label htmlFor="c-message">Message</Label><Textarea id="c-message" required rows={7} value={form.message} onChange={(e) => set({ message: e.target.value })} /></div>
          <div className="flex flex-wrap gap-3">
            {site.contactEmail && <Button type="submit" size="lg"><Mail /> Open in my email app</Button>}
            <Button size="lg" variant="secondary" disabled={!form.message.trim()} onClick={() => void copy()}><Copy /> Copy message</Button>
          </div>
        </form>
        <div className="grid content-start gap-4 text-ink-soft">
          <h2 className="text-xl font-semibold text-ink">How this form works</h2>
          <p className="leading-relaxed">Toran Cards has no server, so this page never sends or stores your message. {site.contactEmail ? 'It opens a ready-written email that you send yourself.' : 'Our contact address is not published yet. You can write your message here and copy it for later.'}</p>
          {site.contactEmail && <p>Prefer to write directly? <a className="font-semibold text-rani underline underline-offset-4" href={`mailto:${site.contactEmail}`}>{site.contactEmail}</a></p>}
        </div>
      </div>
    </>
  );
}
