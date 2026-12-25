import { accountsEnabled } from '@/data/site';
import { LegalPage, type LegalSection } from './LegalPage';

const WITH_ACCOUNTS: LegalSection[] = [
  { title: 'Without an account', paragraphs: ['Your designs, the event details you type and the photos you add are stored in your browser’s own database (IndexedDB) on your device. We do not receive them. Small preferences are kept in local storage.'] },
  { title: 'With an account', paragraphs: ['You sign in with Google. Google confirms who you are and gives us your name, your email address, the address of your profile picture and an account number. We never see your Google password, and we cannot read your mail, files or contacts.', 'Designs saved to your account are stored online, including the names, addresses and photos on the cards. They can contain details of your guests, so only add what the invitation needs. Our database rules let nobody but you open them through this site. The operator of InviteCraft can technically reach the database to run it, and does not look at designs without being asked.', 'We use this information to sign you in and keep your designs, and for nothing else.'] },
  { title: 'Who processes it', paragraphs: ['Accounts and saved designs run on Firebase, a service of Google. The site itself is hosted on GitHub Pages. Both may log technical details such as IP addresses for security. Google and GitHub describe this in their own privacy statements.'] },
  { title: 'What we do not do', paragraphs: ['InviteCraft shows no advertising, runs no analytics and sells no data. Nothing is loaded from Firebase until you choose to sign in.'] },
  { title: 'Deleting your data', paragraphs: ['Deleting a design removes it from your account and your devices. To remove everything, open your account and choose Delete account. That deletes your designs and your account at once and cannot be undone.', 'Signing out removes the account’s designs from that browser and leaves the account as it is. Designs made without an account are removed from My Designs, or by clearing this site’s data in your browser.'] },
  { title: 'Contacting us', paragraphs: ['The contact page prepares a message in your own email app. If you send it, we use what you wrote only to reply.'] },
  { title: 'Changes', paragraphs: ['If this policy changes, the date above changes with it.'] },
];

export const PrivacyPage = () => (
  <LegalPage
    title="Privacy policy"
    intro={accountsEnabled ? 'In short: without an account everything stays on your device. With one, your designs are stored for you and only you can open them.' : 'In short: what you make here stays on your device.'}
    sections={accountsEnabled ? WITH_ACCOUNTS : [
      { title: 'What stays in your browser', paragraphs: ['Your designs, the event details you type and the photos you add are stored in your browser’s own database (IndexedDB) on the device you are using. Small preferences, such as your last download format, are kept in local storage.', 'We do not receive copies of any of this. There are no accounts, and designs are not synchronised between devices.'] },
      { title: 'What we do not do', paragraphs: ['InviteCraft sets no advertising or tracking cookies, runs no analytics and sells no data. Fonts and artwork are served from this site rather than from third parties.'] },
      { title: 'Hosting', paragraphs: ['This site is hosted on GitHub Pages. Like any web host, GitHub may log technical details such as the IP address of visitors for security purposes. GitHub’s own privacy statement explains how it handles that information.'] },
      { title: 'Deleting your data', paragraphs: ['Delete a design from My Designs, or an uploaded photo from the editor’s Uploads panel, and it is gone. Clearing this site’s data in your browser settings removes everything at once. We cannot restore it, because we never had it.'] },
      { title: 'Contacting us', paragraphs: ['The contact page prepares a message in your own email app. If you send it, we receive whatever you chose to include and use it only to reply.'] },
      { title: 'Changes', paragraphs: ['If InviteCraft later adds accounts or payments, this policy will change before those features go live, and the date above will be updated.'] },
    ]}
  />
);
