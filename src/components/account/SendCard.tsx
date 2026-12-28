import { Check, Download, ExternalLink, Image, LoaderCircle, Send } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { site } from '@/data/site';
import { cardAddress, openShared, shareAddress } from '@/features/account/share';
import type { SharedLink } from '@/features/account/types';
import type { Effect } from '@/features/effects/effects';
import { envelopePicture } from '@/features/effects/envelope';
import { cn, downloadBlob, slugify } from '@/utils';

const toFile = (picture: string, name: string) =>
  new File([Uint8Array.from(atob(picture.slice(picture.indexOf(',') + 1)), (c) => c.charCodeAt(0))], name, { type: 'image/jpeg' });
const canSend = (file: File) => 'share' in navigator && 'canShare' in navigator && navigator.canShare({ files: [file] });

interface Props {
  link: SharedLink;
  effect: Effect;
  name: string;
  /** Show a sealed envelope instead of the card. */
  sealed: boolean;
  onSealed(sealed: boolean): void;
}

/**
 * Sends a link. With the share service, chat apps show the card or an envelope as part of
 * the link. Without it they show the same general preview for every link, so a picture of
 * the card can be sent first.
 */
export function SendCard({ link, effect, name, sealed, onSealed }: Props) {
  /** Undefined until loaded. Null: there is no picture, but the link can still be sent. */
  const [card, setCard] = useState<string | null | undefined>(undefined);
  const [envelope, setEnvelope] = useState<{ effect: Effect; picture: string } | null>(null);
  const [pictureSent, setPictureSent] = useState(false);
  useEffect(() => {
    let current = true;
    setCard(undefined);
    setPictureSent(false);
    openShared(link.id).then((pages) => { if (current) setCard(pages?.[0] ?? null); }, () => { if (current) setCard(null); });
    return () => { current = false; };
  }, [link]);
  useEffect(() => {
    if (effect === 'none') return;
    let current = true;
    envelopePicture(effect).then((picture) => { if (current) setEnvelope({ effect, picture }); }, () => undefined);
    return () => { current = false; };
  }, [effect]);

  const closed = envelope?.effect === effect ? envelope.picture : null;
  const useEnvelope = sealed && effect !== 'none';
  const picture = useEnvelope ? closed : card;
  // Made ahead of time: phones only open their share menu straight from a tap.
  const file = useMemo(() => (picture ? toFile(picture, `${useEnvelope ? 'a-card-for-you' : slugify(name) || 'card'}.jpg`) : null), [picture, useEnvelope, name]);
  const address = shareAddress(link.id, effect, sealed);

  // Sent one after the other: given both at once, WhatsApp may put the words above the picture.
  const sendPicture = () => {
    if (!file) return;
    navigator.clipboard?.writeText(address).then(() => toast.success('The link is copied. Paste it as the caption of the picture, or send it next.', { duration: 10_000 }), () => undefined);
    void navigator.share({ files: [file] }).then(() => setPictureSent(true), () => undefined);
  };
  const sendLink = () => { void navigator.share({ text: `You have a card. Tap to open it:\n${address}` }).catch(() => undefined); };
  const canShare = 'share' in navigator;
  const inLink = Boolean(site.shareUrl);
  const twoSteps = !inLink && canShare && card !== null && (!file || canSend(file));
  const waiting = card === undefined || (useEnvelope && !closed);

  return (
    <fieldset className="mt-5">
      <legend className="mb-2 text-sm font-semibold">{inLink ? 'Picture that chats show with the link' : 'Picture to send with the link'}</legend>
      {card === null && <p className="mb-3 text-sm text-ink-soft">The picture could not be loaded. You can still send the link.</p>}
      {card !== null && effect !== 'none' && (
        <div className="mb-3 grid grid-cols-2 gap-2">
          {([[false, 'The card', card], [true, 'Sealed envelope', closed]] as const).map(([value, label, src]) => (
            <label key={label} className={cn('flex cursor-pointer items-center gap-3 rounded-2xl border-2 p-2 text-sm font-semibold has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-rani', sealed === value ? 'border-rani bg-blush text-rani-dark' : 'text-ink-soft hover:bg-mist')}>
              <input type="radio" name="picture" checked={sealed === value} onChange={() => { onSealed(value); setPictureSent(false); }} className="sr-only" />
              <span className="grid size-14 shrink-0 place-items-center">{src && <img src={src} alt="" className="max-h-14 max-w-14 rounded shadow-soft" />}</span>{label}
            </label>
          ))}
        </div>
      )}
      <div className="flex flex-wrap gap-2.5">
        {twoSteps && <Button variant={pictureSent ? 'secondary' : 'primary'} disabled={waiting} onClick={sendPicture}>{waiting ? <LoaderCircle className="animate-spin" /> : pictureSent ? <Check /> : <Image />}1. Send picture</Button>}
        {canShare && <Button variant={twoSteps && !pictureSent ? 'secondary' : 'primary'} onClick={sendLink}><Send />{twoSteps ? '2. Send link' : 'Send link'}</Button>}
        {card !== null && <Button variant="secondary" disabled={!file} onClick={() => { if (file) downloadBlob(file, file.name); }}><Download />Save picture</Button>}
        <Button asChild variant="secondary"><a href={cardAddress(link.id, effect)} target="_blank" rel="noreferrer"><ExternalLink />See what guests see</a></Button>
      </div>
      <p className="mt-2.5 text-sm text-ink-soft">{inLink ? 'WhatsApp and most other chats show this picture as part of the link. While you write, wait a moment until it appears, then send.' : twoSteps ? 'Send the picture first and then the link to the same chat, so the picture is on top. Or paste the link as the caption of the picture to send one message.' : 'Save the picture, add it to your message, and paste the link as its caption.'}</p>
    </fieldset>
  );
}
