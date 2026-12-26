import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input, Label, Textarea } from '@/components/ui/input';
import { addFieldText } from '@/features/editor/actions';
import { allElements } from '@/features/editor/document';
import { placeholderKeys } from '@/features/templates/placeholders';
import { useEditorStore } from '@/store/editorStore';
import type { FieldDefinition } from '@/types';

export function EventDetailsPanel() {
  const doc = useEditorStore((s) => s.document);
  const setField = useEditorStore((s) => s.setField);
  const used = new Set(allElements(doc).flatMap((el) => (el.type === 'text' ? placeholderKeys(el.text) : [])));
  const onCard = doc.fields.filter((f) => used.has(f.key));
  const spare = doc.fields.filter((f) => !used.has(f.key));

  const control = (f: FieldDefinition) => {
    const props = { id: `field-${f.key}`, value: f.value, placeholder: f.hint, onChange: (e: { target: { value: string } }) => setField(f.key, e.target.value) };
    return (
      <div key={f.key}>
        <Label htmlFor={props.id}>{f.label}</Label>
        {f.type === 'textarea' ? <Textarea rows={2} {...props} /> : <Input type={f.type} {...props} />}
      </div>
    );
  };
  return (
    <div className="grid gap-4 p-5">
      {onCard.length > 0 ? <p className="text-sm text-ink-soft">Type here and the card updates as you go.</p> : <p className="text-sm text-ink-soft">Fill in a detail, then add it to your card.</p>}
      {onCard.map(control)}
      {spare.length > 0 && (
        <>
          {onCard.length > 0 && <h3 className="mt-3 border-t pt-5 font-semibold">Not on this card yet</h3>}
          {spare.map((f) => (
            <div key={f.key}>
              {control(f)}
              <Button size="sm" variant="ghost" className="mt-1 -ml-2 text-rani" disabled={!f.value.trim()} onClick={() => addFieldText(f.key)}><Plus /> Add {f.label.toLowerCase()} to card</Button>
            </div>
          ))}
        </>
      )}
    </div>
  );
}
