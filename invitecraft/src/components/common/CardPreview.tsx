import { useEffect, useRef } from 'react';
import { loadDocumentAssets } from '@/features/editor/assets';
import { renderToCanvas } from '@/features/editor/fabricObjects';
import type { CardDocument } from '@/types';
import { cn } from '@/utils';

/** Draws a card with the export engine, so what you see is what you download. */
export default function CardPreview({ document: doc, width = 900, label, className }: {
  document: CardDocument; width?: number; label: string; className?: string;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    let current = true;
    void loadDocumentAssets(doc).catch(() => undefined).then(() => {
      const target = ref.current;
      if (!current || !target) return;
      const drawn = renderToCanvas(doc, width / doc.width, { placeholders: true });
      target.width = drawn.width;
      target.height = drawn.height;
      target.getContext('2d')?.drawImage(drawn, 0, 0);
    });
    return () => { current = false; };
  }, [doc, width]);
  return <canvas ref={ref} role="img" aria-label={label} className={cn('block h-auto w-full bg-mist', className)} style={{ aspectRatio: `${doc.width} / ${doc.height}` }} />;
}
