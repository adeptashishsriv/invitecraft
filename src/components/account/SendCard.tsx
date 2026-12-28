import { Download, ExternalLink, Image, LoaderCircle, MessageCircle, Send } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { openShared } from '@/features/account/share';
import type { SharedLink } from '@/features/account/types';
import type { Effect } from '@/features/effects/effects';
import { designImage, envelopeImage } from '@/features/effects/envelope';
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
  useEffect(() => {
    let current = true;
    setCard(undefined);
    openShared(link.id).then((pages) => { if (current) setCard(pages?.length ? pages : null); }, () => { if (current) setCard(null); });
    return () => { current = false; };
  }, [link]);
  // Made ahead of time: phones only open their share menu straight from a tap.
  const files = useMemo(() => card?.map((page, i) => toFile(page, `${slugify(name) || 'card'}${card.length > 1 ? `-page-${i + 1}` : ''}.jpg`)), [card, name]);
  const several = files !== undefined && files.length > 1;
  const template = getTemplate(templateId);
  const canShare = 'share' in navigator;
  const share = (data: ShareData) => { void navigator.share(data).catch(() => undefined); };

  return (
    <section aria-labelledby="send" className="mt-5">
      <h3 id="send" className="mb-2 text-sm font-semibold">What chats show with the link</h3>
      <div className="flex items-center gap-4">
        <img src={assetUrl(template ? designImage(template.id) : envelopeImage(effect))} alt={template ? `The ${template.name} design with the words You have a card` : 'A sealed envelope with the words You have a card'} width={1200} height={630} className="h-auto w-36 shrink-0 rounded-xl border sm:w-44" />
        <p className="text-sm text-ink-soft">{template ? 'WhatsApp and most other chats show the original design. Your own words, photos and colours appear when the link is opened.' : 'WhatsApp and most other chats show this envelope. Your card appears when the link is opened.'}</p>
      </div>
      <div className="mt-4 flex flex-wrap gap-2.5">
        <Button asChild><a href={`https://wa.me/?text=${encodeURIComponent(address)}`} target="_blank" rel="noreferrer"><MessageCircle />WhatsApp</a></Button>
        {canShare && <Button variant="secondary" onClick={() => share({ url: address })}><Send />Other apps</Button>}
        {canShare && (!files || canSend(files)) && card !== null && <Button variant="secondary" disabled={!files} onClick={() => { if (files) share({ files }); }}>{files ? <Image /> : <LoaderCircle className="animate-spin" />}{several ? 'Send pictures' : 'Send picture'}</Button>}
        {card !== null && <Button variant="secondary" disabled={!files} onClick={() => files?.forEach((file) => downloadBlob(file, file.name))}><Download />{several ? 'Save pictures' : 'Save picture'}</Button>}
        <Button asChild variant="secondary"><a href={address} target="_blank" rel="noreferrer"><ExternalLink />See what guests see</a></Button>
      </div>
      {card === null ? <p className="mt-2.5 text-sm text-ink-soft">The picture of the card could not be loaded. You can still send the link.</p>
        : <p className="mt-2.5 text-sm text-ink-soft">In WhatsApp, wait until the picture appears above your message, then send. {several ? `To show the card itself too, send its ${files.length} pages as pictures first.` : 'To show the card itself too, send its picture first.'}</p>}
    </section>
  );
}
