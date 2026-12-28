import { Download, ExternalLink, LoaderCircle, Send } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { openShared, shareAddress } from '@/features/account/share';
import type { SharedLink } from '@/features/account/types';
import type { Effect } from '@/features/effects/effects';
import { envelopePicture } from '@/features/effects/envelope';
import { cn, downloadBlob, slugify } from '@/utils';

const toFile = (picture: string, name: string) =>
  new File([Uint8Array.from(atob(picture.slice(picture.indexOf(',') + 1)), (c) => c.charCodeAt(0))], name, { type: 'image/jpeg' });
const canSend = (file: File) => 'share' in navigator && 'canShare' in navigator && navigator.canShare({ files: [file] });

/**
 * Sends a link together with a picture, because chat apps show the same general
 * preview for every link. The picture is the one behind the link, so both agree.
 */
export function SendCard({ link, effect, name }: { link: SharedLink; effect: Effect; name: string }) {
  /** Undefined until loaded. Null: there is no picture, but the link can still be sent. */
  const [card, setCard] = useState<string | null | undefined>(undefined);
  const [envelope, setEnvelope] = useState<{ effect: Effect; picture: string } | null>(null);
  const [sealed, setSealed] = useState(false);
  useEffect(() => {
    let current = true;
    setCard(undefined);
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
  const address = shareAddress(link.id, effect);

  const send = () => {
    const text = `You have a card. Tap to open it:\n${address}`;
    if (!file || !canSend(file)) { void navigator.share({ title: name, url: address }).catch(() => undefined); return; }
    // Some apps keep the picture and drop the words.
    navigator.clipboard?.writeText(address).then(() => toast.success('The link is also copied. If it is missing next to the picture, paste it.', { duration: 10_000 }), () => undefined);
    void navigator.share({ files: [file], text }).catch(() => undefined);
  };
  const waiting = card === undefined || (useEnvelope && !closed);

  return (
    <fieldset className="mt-5">
      <legend className="mb-2 text-sm font-semibold">Picture to send with the link</legend>
      {card === null && <p className="mb-3 text-sm text-ink-soft">The picture could not be loaded. You can still send the link.</p>}
      {card !== null && effect !== 'none' && (
        <div className="mb-3 grid grid-cols-2 gap-2">
          {([[false, 'The card', card], [true, 'Sealed envelope', closed]] as const).map(([value, label, src]) => (
            <label key={label} className={cn('flex cursor-pointer items-center gap-3 rounded-2xl border-2 p-2 text-sm font-semibold has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-rani', sealed === value ? 'border-rani bg-blush text-rani-dark' : 'text-ink-soft hover:bg-mist')}>
              <input type="radio" name="picture" checked={sealed === value} onChange={() => setSealed(value)} className="sr-only" />
              <span className="grid size-14 shrink-0 place-items-center">{src && <img src={src} alt="" className="max-h-full max-w-full rounded shadow-soft" />}</span>{label}
            </label>
          ))}
        </div>
      )}
      <div className="flex flex-wrap gap-2.5">
        {'share' in navigator && <Button disabled={waiting} onClick={send}>{waiting ? <LoaderCircle className="animate-spin" /> : <Send />}Send</Button>}
        {card !== null && <Button variant="secondary" disabled={!file} onClick={() => { if (file) downloadBlob(file, file.name); }}><Download />Save picture</Button>}
        <Button asChild variant="secondary"><a href={address} target="_blank" rel="noreferrer"><ExternalLink />See what guests see</a></Button>
      </div>
      <p className="mt-2.5 text-sm text-ink-soft">{'share' in navigator ? 'Send opens your apps with the picture and the link. On a computer you can also save the picture and add it to your message yourself.' : 'Save the picture, add it to your message, and paste the link as its caption.'}</p>
    </fieldset>
  );
}
