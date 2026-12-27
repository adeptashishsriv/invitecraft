import { accountsEnabled } from '@/data/site';
import { LegalPage } from './LegalPage';

export const TermsPage = () => (
  <LegalPage
    title="Terms and conditions"
    intro="The ground rules for using Toran Cards."
    sections={[
      { title: 'Using the service', paragraphs: ['You may use Toran Cards to create, download, print and share invitations. The service is a preview: features may change, and it is offered as it is, without a promise that it will always be available or free of errors.'] },
      { title: 'Your finished invitations', paragraphs: ['Cards you make are yours to print and share for personal events and for events run by your organisation. You keep all rights in the words and photos you add.'] },
      { title: 'Templates and artwork', paragraphs: ['The templates and decorations remain the property of Toran Cards. You may not resell, redistribute or repackage them as templates, stock artwork or a competing product. Fonts are used under the SIL Open Font License.'] },
      { title: 'Your content', paragraphs: ['Only add photos and text that you have the right to use. You are responsible for what you create and send, and you may not use Toran Cards for unlawful, deceptive or harassing material.'] },
      { title: 'Saved designs', paragraphs: accountsEnabled ? ['Without an account, designs are stored in your browser only. With an account they are also stored online while the service runs. Neither is a backup service, so please export a copy of anything important.', 'You are responsible for your Google account. You can delete your Toran Cards account at any time, and we may close accounts and remove shared cards that break these terms.'] : ['Designs are stored in your browser only. Please export a copy of anything important, because we cannot recover designs lost through cleared browser data or a damaged device.'] },
      { title: 'Check before you print', paragraphs: ['Please proofread dates, names and addresses, and order a sample before a large print run. As far as the law allows, we are not liable for printing costs or other losses that follow from using the service.'] },
      { title: 'Premium features', paragraphs: ['Items marked Premium are open to everyone during the preview, and no payments are taken. Separate terms will apply if paid plans are introduced.'] },
    ]}
  />
);
