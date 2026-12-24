import { LegalPage } from './LegalPage';

export const PrivacyPage = () => (
  <LegalPage
    title="Privacy policy"
    intro="In short: what you make here stays on your device."
    sections={[
      { title: 'What stays in your browser', paragraphs: ['Your designs, the event details you type and the photos you add are stored in your browser’s own database (IndexedDB) on the device you are using. Small preferences, such as your last download format, are kept in local storage.', 'We do not receive copies of any of this. There are no accounts, and designs are not synchronised between devices.'] },
      { title: 'What we do not do', paragraphs: ['InviteCraft sets no advertising or tracking cookies, runs no analytics and sells no data. Fonts and artwork are served from this site rather than from third parties.'] },
      { title: 'Hosting', paragraphs: ['This site is hosted on GitHub Pages. Like any web host, GitHub may log technical details such as the IP address of visitors for security purposes. GitHub’s own privacy statement explains how it handles that information.'] },
      { title: 'Deleting your data', paragraphs: ['Delete a design from My Designs, or an uploaded photo from the editor’s Uploads panel, and it is gone. Clearing this site’s data in your browser settings removes everything at once. We cannot restore it, because we never had it.'] },
      { title: 'Contacting us', paragraphs: ['The contact page prepares a message in your own email app. If you send it, we receive whatever you chose to include and use it only to reply.'] },
      { title: 'Changes', paragraphs: ['If InviteCraft later adds accounts or payments, this policy will change before those features go live, and the date above will be updated.'] },
    ]}
  />
);
