import { Download, ExternalLink, Image, LoaderCircle, Send } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { openShared, shareAddress } from '@/features/account/share';
import type { SharedLink } from '@/features/account/types';
import type { Effect } from '@/features/effects/effects';
import { envelopeImage } from '@/features/effects/envelope';
import { assetUrl, downloadBlob, slugify } from '@/utils';

const toFile = (picture: string, name: string) =>
  new File([Uint8Array.from(atob(picture.slice(picture.indexOf(',') + 1)), (c) => c.charCodeAt(0))], name, { type: 'image/jpeg' });
const canSend = (file: File) => 'canShare' in navigator && navigator.canShare({ files: [file] });

/**
 * Sends the link, which chat apps show with an envelope. They cannot show the card itself,
 * so a picture of it can be sent as well. That is a separate step, because WhatsApp may put
 * the words above the picture when it gets both at once.
 */
export function SendCard({ link, effect, name }: { link: SharedLink; effect: Effect; name: string }) {
  /** The picture behind the link. Undefined until loaded, null if there is none. */
  const [card, setCard] = useState<string | null | undefined>(undefined);
  useEffect(() => {
    let current = true;
    setCard(undefined);
    openShared(link.id).then((pages) => { if (current) setCard(pages?.[0] ?? null); }, () => { if (current) setCard(null); });
    return () => { current = false; };
  }, [link]);
  // Made ahead of time: phones only open their share menu straight from a tap.
  const file = useMemo(() => (card ? toFile(card, `${slugify(name) || 'card'}.jpg`) : null), [card, name]);
  const address = shareAddress(link.id, effect);
  const envelope = envelopeImage(effect);
  const canShare = 'share' in navigator;
  const share = (data: ShareData) => { void navigator.share(data).catch(() => undefined); };

  return (
    <section aria-labelledby="send" className="mt-5">
      <h3 id="send" className="mb-2 text-sm font-semibold">What chats show with the link</h3>
      <div className="flex items-center gap-4">
        <img src={assetUrl(envelope ?? 'images/og-cover.jpg')} alt={envelope ? 'A sealed envelope with the words You have a card' : 'The general Toran Cards picture'} width={1200} height={630} className="h-auto w-36 shrink-0 rounded-xl border sm:w-44" />
        <p className="text-sm text-ink-soft">{envelope ? 'WhatsApp and most other chats show this envelope. The card stays a surprise until it is opened.' : 'Choose an opening above to show an envelope instead.'}</p>
      </div>
      <div className="mt-4 flex flex-wrap gap-2.5">
        {canShare && <Button onClick={() => share({ text: `You have a card. Tap to open it:\n${address}` })}><Send />Send link</Button>}
        {canShare && (!file || canSend(file)) && card !== null && <Button variant="secondary" disabled={!file} onClick={() => { if (file) share({ files: [file] }); }}>{file ? <Image /> : <LoaderCircle className="animate-spin" />}Send picture</Button>}
        {card !== null && <Button variant="secondary" disabled={!file} onClick={() => { if (file) downloadBlob(file, file.name); }}><Download />Save picture</Button>}
        <Button asChild variant="secondary"><a href={address} target="_blank" rel="noreferrer"><ExternalLink />See what guests see</a></Button>
      </div>
      {card === null ? <p className="mt-2.5 text-sm text-ink-soft">The picture of the card could not be loaded. You can still send the link.</p>
        : <p className="mt-2.5 text-sm text-ink-soft">To show the card itself in the chat, send its picture first and then the link.</p>}
    </section>
  );
}
