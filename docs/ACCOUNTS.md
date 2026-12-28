# Accounts with Google sign-in

People can sign up with Google and save finished cards and drafts to an account. This runs on Firebase's free Spark plan. There is no server to deploy, and no payment card is needed.

Accounts are optional. Until you complete the steps below, the site works exactly as before and shows no sign-in button.

## Set it up

About ten minutes, once.

1. **Create a project** at [console.firebase.google.com](https://console.firebase.google.com). You can decline Google Analytics here; the site's own analytics is set up separately (see [Deployment](DEPLOYMENT.md#google-analytics)).
2. **Turn on Google sign-in.** Open **Authentication → Sign-in method → Google**, enable it, choose a support email and save.
3. **Allow your address.** Open **Authentication → Settings → Authorized domains** and add `torancards.com`, `www.torancards.com` and, until the domain works, `USERNAME.github.io`. Leave out `https://` and the repository name. Check that `localhost` is listed if you want to test on your own computer.
4. **Create the database.** Open **Firestore Database → Create database**, choose **Standard edition**, a location near your visitors (it cannot be changed later), and **production mode**.
5. **Publish the security rules.** Open the **Rules** tab, replace everything with the contents of [`firestore.rules`](../firestore.rules) and press **Publish**. Do not skip this. In production mode nothing can be saved without them, and in test mode anyone could read everything.
6. **Get the two values.** Open **Project settings → General → Your apps**, add a **Web** app, and copy `apiKey` and `projectId`.

**On your computer:** copy `.env.example` to `.env.local`, fill in both values and run `npm run dev`.

**On GitHub:** open **Settings → Secrets and variables → Actions → Variables** and add `FIREBASE_API_KEY` and `FIREBASE_PROJECT_ID`. Run the deploy workflow again.

Then sign in on two devices, save a card on one and open **My Designs** on the other.

### Are these values secret?

No. The API key only tells Google which project a request is for, and every visitor's browser receives it. The security rules protect the data. Never put a *service account* key in this project; that one is secret, and Toran Cards does not need it.

## Before you open it to the public

- Have the privacy policy and terms reviewed. They already describe accounts when accounts are switched on.
- In the Google Cloud console, under **Google Auth Platform → Branding**, add the app name, logo and links to your privacy policy and terms. People see these when they sign in.
- Google's [branding guidelines](https://developers.google.com/identity/branding-guidelines) ask for their "G" logo on the sign-in button. Download it from that page and add it in `src/components/account/AccountDialog.tsx`.

## How saving works

Work is always saved in the browser first, then copied to the account about three seconds later. The editor therefore stays fast and works offline.

| Situation | What happens |
| --- | --- |
| Offline | Work continues. It is sent once the connection is back |
| Edited on two devices at once | Both versions are kept. The other one appears as "… (from another device)" |
| Designs made before signing in | They stay in the browser until the person chooses to add them |
| Signing out | The account's designs are removed from that browser, not from the account. If something is not saved yet, the person is asked first |
| The session ends | The designs stay visible and the person is asked to sign in again |
| Deleting the account | Google confirms who it is, then all designs, shared links and the account are deleted |

## Share links

**Share link** in the editor puts a picture of each page online (JPEG, up to 400 KB) and gives a link such as `torancards.com/card/wedding-001/#…-petals`. Guests need no account and download no Firebase code.

- **How the card opens** is chosen before the link is made and can be changed later. It is the ending of the link, such as `-petals`. Without an ending the card shows at once. Cards that were not made from a template have it in the page instead: `/card/petals/#…`. Every variant opens the same card, and nothing about the effect is stored online. The choice for each design is remembered in the browser where it was made. Guests whose device asks for reduced motion see the card without the envelope.
- The code after `#` has 122 random bits. Browsers do not send it to web servers, and Google Analytics does not receive it. The one exception is the **WhatsApp** button, which hands the link to WhatsApp through `wa.me`.
- The pages are marked `noindex` and are not in the sitemap. Each names a picture that chat apps show with the link: the design of the template with "You have a card" in place of its words, or an envelope for cards without a template. They cannot show the card itself: that would take a server that knows the code, and GitHub Pages only serves ready files. `npm run previews` draws the pictures; `tools/previews/chat.ts` says where the words go.
- The link keeps showing the shared version until the person chooses **Update link**. **Stop sharing**, deleting the design and deleting the account all remove the picture.
- **Send picture** passes a picture of every page to the chat app. It is separate from the link, because WhatsApp can put the words above the picture when it gets both at once.
- **WhatsApp** opens `wa.me` with only the link in the message box. **Other apps** passes only the link to the share menu. WhatsApp shows no picture for a link that arrives inside a sentence.
- **My Designs** marks shared cards, can show only those, and says when a card was changed after it was shared. The list comes from the account, so it is the same on every device.
- To remove a card someone reported, open **Firestore Database → shared** and delete the document whose ID is the code in the link.

After changing `firestore.rules`, publish the rules **before** you deploy the site.

Pictures under **Uploads** are not synchronised. A photo that is on a card travels with that card.

## Where the data is

```
users/{uid}/designs/{id}                    version, number of parts, date
users/{uid}/parts/{id}_{version}_{number}   the design, compressed, in pieces
users/{uid}/links/{design id}               which link a design has
shared/{link id}                            pictures of a shared card, readable by anyone who has the ID
```

A Firestore document holds at most 1 MiB, so larger designs are split. A design may use up to 12 parts, about 10 MB after compression. Cloud Storage would be the usual home for photos, but it now requires a billing plan.

The new version is written first, and only then does the design point to it. An interrupted save cannot damage the previous version.

Names and email addresses are kept by Firebase Authentication. You can see registered people under **Authentication → Users**.

## Free limits

| | Free allowance |
| --- | --- |
| Stored designs | 1 GiB for the whole site |
| Reads | 50,000 a day |
| Writes and deletes | 20,000 a day each |
| Downloads from the database | 10 GiB a month |

A shared card takes about 150 to 400 KB a page, and every visit downloads it again: 10 GiB is roughly 30,000 visits a month. A card without photos takes a few kilobytes, one with photos often 1 to 5 MB. The storage limit is therefore the one to watch: it holds tens of thousands of plain cards, but only a few hundred with large photos. On the free plan, Google stops accepting data at the limit and does not send a bill. People then see that their work is safe in the browser but not in the account.

There is no limit per person. If the site becomes popular, add one, and consider [App Check](https://firebase.google.com/docs/app-check).

## Tests

- `npm test` covers the synchronisation logic.
- `npm run test:accounts` runs the security rules and complete sign-in journeys against Google's official emulators. It needs Java 21 and downloads the emulators the first time. No Firebase project is needed.

## Code

| File | Role |
| --- | --- |
| `src/features/account/types.ts` | `AccountBackend`, the only contract the site relies on |
| `src/features/account/firebase.ts` | Its Firebase implementation, downloaded only when someone signs in |
| `src/features/account/sync.ts` | Synchronisation and conflicts |
| `src/store/accountStore.ts` | Who is signed in, and what is waiting to be sent |
| `src/components/account` | Buttons and windows |

Sources: [Firestore limits](https://firebase.google.com/docs/firestore/quotas), [Google sign-in](https://firebase.google.com/docs/auth/web/google-signin), [Cloud Storage plan requirement](https://firebase.google.com/docs/storage/faqs-storage-changes-announced-sept-2024), checked in December 2026.
