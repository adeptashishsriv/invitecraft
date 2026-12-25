import { PageHeader } from '@/components/common/PageHeader';
import { Accordion } from '@/components/ui/accordion';
import { faqs } from '@/data/faq';

export const FaqPage = () => (
  <>
    <PageHeader title="Questions and answers" />
    <div className="wrap"><div className="max-w-3xl"><Accordion items={faqs} /></div></div>
  </>
);
