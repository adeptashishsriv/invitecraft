import { accountsEnabled, analyticsEnabled, site } from '@/data/site';
import { LegalPage, type LegalSection } from './LegalPage';

/** Only on sites that have a Google Analytics ID. */
const ANALYTICS: LegalSection[] = analyticsEnabled ? [
  { title: 'Google Analytics and cookies', paragraphs: [
    'We ask before using Google Analytics. Nothing is loaded from it, and it sets no cookies, unless you choose Accept. If you choose Reject, the site works in the same way.',
    'If you accept, Google receives the pages you visit here, how you arrived, your type of device and browser, and your approximate location, which it works out from your IP address. We use this to see which pages and designs are useful. We do not send your designs, event details, photos, name or email address to it, and we have switched off its advertising features. Google processes this information for us and may do so outside your country.',
    'Google Analytics sets cookies whose names start with _ga. They tell visits apart and expire 13 months after your last visit at the latest. Your choice itself is kept in local storage, and we ask again after a year.',
    'You can change your mind at any time with Cookie settings at the bottom of every page outside the editor. Choosing Reject there stops Google Analytics and removes its cookies from this browser.',
  ] },
] : [];
const NO_ANALYTICS = analyticsEnabled ? ' ' : ', runs no analytics ';

const WITH_ACCOUNTS: LegalSection[] = [
  { title: 'Without an account', paragraphs: ['Your designs, the event details you type and the photos you add are stored in your browser’s own database (IndexedDB) on your device. We do not receive them. Small preferences are kept in local storage.'] },
  { title: 'With an account', paragraphs: ['You sign in with Google. Google confirms who you are and gives us your name, your email address, the address of your profile picture and an account number. We never see your Google password, and we cannot read your mail, files or contacts.', 'Designs saved to your account are stored online, including the names, addresses and photos on the cards. They can contain details of your guests, so only add what the invitation needs. Our database rules let nobody but you open them through this site, unless you share a card with a link. The operator of Toran Cards can technically reach the database to run it, and does not look at designs without being asked.', 'We use this information to sign you in and keep your designs, and for nothing else.'] },
  { title: 'Cards you share with a link', paragraphs: ['Nothing is shared until you choose Create link in the editor. We then store a picture of the finished card online, next to the account number it belongs to. Anyone who has the link can open that picture and read what is on it, without an account. The link contains a long random code, we ask search engines not to list the page, and your name and email address are not shown unless you wrote them on the card.', ...(site.shareUrl ? ['Chat apps such as WhatsApp ask for a picture when a link is pasted, and show it in the chat to everyone the link is sent to. That is a small picture of the card, or a sealed envelope if you choose one. These requests, and people who open the link, pass through Netlify, which hosts that part of the site and handles technical data such as the IP address.'] : []), 'The picture stays as it was until you choose Update link. Choose Stop sharing, delete the design or delete your account, and it is deleted. Copies that people saved or forwarded are out of our reach.'] },
  { title: 'Who processes it', paragraphs: ['Accounts and saved designs run on Firebase, a service of Google. The site itself is hosted on GitHub Pages. Both may log technical details such as IP addresses for security. Google and GitHub describe this in their own privacy statements.'] },
  { title: 'What we do not do', paragraphs: [`Toran Cards shows no advertising${NO_ANALYTICS}and sells no data. Nothing is loaded from Firebase until you choose to sign in or open a card that was shared with you.`] },
  ...ANALYTICS,
  { title: 'Deleting your data', paragraphs: ['Deleting a design removes it from your account and your devices. To remove everything, open your account and choose Delete account. That deletes your designs, your shared links and your account at once and cannot be undone.', 'Signing out removes the account’s designs from that browser and leaves the account as it is. Designs made without an account are removed from My Designs, or by clearing this site’s data in your browser.'] },
  { title: 'Contacting us', paragraphs: ['The contact page prepares a message in your own email app. If you send it, we use what you wrote only to reply.'] },
  { title: 'Changes', paragraphs: ['If this policy changes, the date above changes with it.'] },
];

export const PrivacyPage = () => (
  <LegalPage
    title="Privacy policy"
    intro={accountsEnabled ? 'In short: without an account your designs stay on your device. With one, your designs are stored for you, and only you can open them unless you share a card with a link.' : 'In short: what you make here stays on your device.'}
    sections={accountsEnabled ? WITH_ACCOUNTS : [
      { title: 'What stays in your browser', paragraphs: ['Your designs, the event details you type and the photos you add are stored in your browser’s own database (IndexedDB) on the device you are using. Small preferences, such as your last download format, are kept in local storage.', 'We do not receive copies of any of this. There are no accounts, and designs are not synchronised between devices.'] },
      { title: 'What we do not do', paragraphs: [`Toran Cards ${analyticsEnabled ? 'shows no advertising and' : 'sets no advertising or tracking cookies, runs no analytics and'} sells no data. Fonts and artwork are served from this site rather than from third parties.`] },
      ...ANALYTICS,
      { title: 'Hosting', paragraphs: ['This site is hosted on GitHub Pages. Like any web host, GitHub may log technical details such as the IP address of visitors for security purposes. GitHub’s own privacy statement explains how it handles that information.'] },
      { title: 'Deleting your data', paragraphs: ['Delete a design from My Designs, or an uploaded photo from the editor’s Uploads panel, and it is gone. Clearing this site’s data in your browser settings removes everything at once. We cannot restore it, because we never had it.'] },
      { title: 'Contacting us', paragraphs: ['The contact page prepares a message in your own email app. If you send it, we receive whatever you chose to include and use it only to reply.'] },
      { title: 'Changes', paragraphs: ['If Toran Cards later adds accounts or payments, this policy will change before those features go live, and the date above will be updated.'] },
    ]}
  />
);
