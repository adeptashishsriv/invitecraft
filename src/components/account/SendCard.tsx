import { Check, Copy, Download, Eye, Image, LoaderCircle, MessageCircle, Send } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { openShared } from '@/features/account/share';
import type { SharedLink } from '@/features/account/types';
import type { Effect } from '@/features/effects/effects';
import { designImage, envelopeImage } from '@/features/effects/envelope';
import { signPicture } from '@/features/exports/signPicture';
import { getTemplate } from '@/services/templateService';
import { assetUrl, downloadBlob, slugify } from '@/utils';

const toFile = (picture: string, name: string) =>
  new File([Uint8Array.from(atob(picture.slice(picture.indexOf(',') + 1)), (c) => c.charCodeAt(0))], name, { type: 'image/jpeg' });
const canSend = (files: File[]) => 'canShare' in navigator && navigator.canShare({ files });

/**
 * Sends the link, which chat apps show with the design of the template, or with an envelope.
 * The link goes alone: when it comes inside a sentence from the share menu, WhatsApp shows no
 * picture. Chat apps cannot show the card itself, so a picture of it can be sent as well. That is a separate step, because
 * WhatsApp may put the words above the picture when it gets both at once.
 */
export function SendCard({ link, address, effect, templateId, name }: { link: SharedLink; address: string; effect: Effect; templateId: string | null; name: string }) {
  /** The pictures behind the link, one per page. Undefined until loaded, null if there are none. */
  const [card, setCard] = useState<string[] | null | undefined>(undefined);
  /** The same pictures with our web address below the card. These are sent, the plain ones are saved. */
  const [signed, setSigned] = useState<string[] | undefined>(undefined);
  useEffect(() => {
    let current = true;
    setCard(undefined);
    setSigned(undefined);
    void (async () => {
      const pages = await openShared(link.id).catch(() => null);
      if (!current) return;
      setCard(pages);
      if (!pages) return;
      // A card without the address is better than no card.
      const made = await Promise.all(pages.map(signPicture)).catch(() => pages);
      if (current) setSigned(made);
    })();
    return () => { current = false; };
  }, [link]);
  // Made ahead of time: phones only open their share menu straight from a tap.
  const [files, sending] = useMemo(() => [card, signed].map((pages) => pages?.map((page, i) => toFile(page, `${slugify(name) || 'card'}${pages.length > 1 ? `-page-${i + 1}` : ''}.jpg`))), [card, signed, name]);
  const several = files !== undefined && files.length > 1;
  const template = getTemplate(templateId);
  const [copied, setCopied] = useState('');
  /** Some browsers block copying. The address is then shown, to be copied by hand. */
  const [blocked, setBlocked] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(address);
      setCopied(address);
      setTimeout(() => setCopied(''), 2500);
    } catch {
      setBlocked(true);
      toast.error('Copying is blocked in this browser. Select the link and copy it.');
    }
  };
  const canShare = 'share' in navigator;
  const share = (data: ShareData) => { void navigator.share(data).catch(() => undefined); };

  return (
    <section aria-label="Send the card" className="mt-5">
      <div className="overflow-hidden rounded-2xl border bg-mist sm:flex sm:items-center">
        <img src={assetUrl(template ? designImage(template.id) : envelopeImage(effect))} alt={template ? `The ${template.name} design with the words You have a card` : 'A sealed envelope with the words You have a card'} width={1200} height={630} className="h-40 w-full object-cover sm:h-auto sm:w-52" />
        <p className="px-4 py-2.5 text-sm text-ink-soft"><b className="block text-base font-semibold text-ink">You have a card</b>Tap to open it.<br />{window.location.hostname}</p>
      </div>
      <p className="mt-2.5 text-sm text-ink-soft">This is how the link looks in a chat once its picture has loaded. {template ? 'Your own words appear when it is opened.' : 'Your card appears when it is opened.'}</p>
      {/* A button left over on its own takes the whole row. */}
      <div className="mt-4 grid grid-cols-2 gap-2.5 *:px-2 [&>:last-child:nth-child(odd)]:col-span-2">
        <Button asChild><a href={`https://wa.me/?text=${encodeURIComponent(address)}`} target="_blank" rel="noreferrer"><MessageCircle />WhatsApp</a></Button>
        {canShare && <Button variant="secondary" onClick={() => share({ url: address })}><Send />Other apps</Button>}
        {canShare && (!sending || canSend(sending)) && card !== null && <Button variant="secondary" disabled={!sending} onClick={() => { if (sending) share({ files: sending }); }}>{sending ? <Image /> : <LoaderCircle className="animate-spin" />}{several ? 'Send pictures' : 'Send picture'}</Button>}
        {card !== null && <Button variant="secondary" disabled={!files} onClick={() => files?.forEach((file) => downloadBlob(file, file.name))}><Download />{several ? 'Save pictures' : 'Save picture'}</Button>}
      </div>
      {card === null && <p className="mt-2.5 text-sm text-ink-soft">The picture of the card could not be loaded. You can still send the link.</p>}
      <div className="my-2 flex justify-around">
        <Button variant="ghost" className="px-3 text-rani" onClick={() => void copy()}>{copied === address ? <Check /> : <Copy />}{copied === address ? 'Copied' : 'Copy link'}</Button>
        <Button asChild variant="ghost" className="px-3 text-rani"><a href={address} target="_blank" rel="noreferrer"><Eye />See what guests see</a></Button>
      </div>
      {blocked && <Input readOnly aria-label="Link" value={address} className="mb-4 h-11" onFocus={(e) => e.target.select()} />}
    </section>
  );
}
