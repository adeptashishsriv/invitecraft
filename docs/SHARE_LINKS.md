# Pictures in share links

WhatsApp and other chat apps show a picture with a link. They ask a web server for the page and read the picture's address from it. The site is made of ready files, and the code after the `#` of a card's address never reaches a server, so on its own the site can only show one general picture for every card.

The folder `share-service` holds a small service that answers for each card. It is optional: without it, links go straight to the site.

| Address | Answer |
| --- | --- |
| `/<code>` | A page that names the picture, and sends people on to `/card/#<code>` |
| `/<code>-sealed` | The same, with a picture of a sealed envelope |
| `/<id>.jpg` | The picture, 1200 × 630, read from `shared/{id}` in Firestore |

The picture is made in the browser when a link is created or updated. Older links show the first page of the card until **Update link** is chosen. After **Stop sharing** the picture is gone within about 5 minutes. Pictures already shown in a chat stay there.

Opening a link costs no Firestore reads in the service. Each request for a card's picture costs one.

## Set it up on Netlify

1. Publish `firestore.rules`. The new rules allow the wide picture. **Do this first**, or creating links fails once the service is switched on.
2. In Netlify, add a project from the GitHub repository and set **Base directory** to `share-service`. The rest comes from `netlify.toml`.
3. Under **Environment variables** add `FIREBASE_API_KEY` and `FIREBASE_PROJECT_ID`, the same public values as on GitHub, and `SITE_URL`, for example `https://www.torancards.com`.
4. Under **Domain management** add `share.torancards.com`. Netlify shows the name to point it to. Add that as a `CNAME` record named `share` where the domain's DNS is managed.
5. Open `https://share.torancards.com/`. It should lead to the site.
6. On GitHub, add the variable `SHARE_URL` with the value `https://share.torancards.com` and run the deploy workflow again.

To switch it off, delete `SHARE_URL` and deploy again. Keep the service running, because links that were sent already go through it.

The free plan has a monthly allowance. If it runs out, Netlify pauses the project and these links stop working until the next month, so look at the usage now and then.

`share.mjs` is a plain function from `Request` to `Response`. To move to another host, write a new file like `netlify/functions/card.mjs`.

## Run it here

`npm run test:accounts` starts the service with the Firebase emulators and checks it the way a chat app and a guest would.
