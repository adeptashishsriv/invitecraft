import { Plus } from 'lucide-react';
import { Accordion as Primitive } from 'radix-ui';
import type { ReactNode } from 'react';

export function Accordion({ items }: { items: { question: string; answer: ReactNode }[] }) {
  return (
    <Primitive.Root type="multiple" className="divide-y border-y">
      {items.map((item) => (
        <Primitive.Item key={item.question} value={item.question}>
          <Primitive.Header>
            <Primitive.Trigger className="group flex w-full items-center justify-between gap-6 py-5 text-left text-lg font-semibold hover:text-rani">
              {item.question}
              <Plus className="size-5 shrink-0 text-rani transition-transform duration-200 group-data-[state=open]:rotate-45" />
            </Primitive.Trigger>
          </Primitive.Header>
          {/* Kept in the page while closed, so that search engines can read it. */}
          <Primitive.Content forceMount className="data-[state=closed]:hidden">
            <p className="max-w-[68ch] pb-6 leading-relaxed text-ink-soft">{item.answer}</p>
          </Primitive.Content>
        </Primitive.Item>
      ))}
    </Primitive.Root>
  );
}
