# Open Keep shared notes server

A small relay that lets Open Keep users share single notes and keep them in sync. It runs on your own Cloudflare account; the free plan is enough for a family or a small team.

It never sees your notes. Each shared note is encrypted on the phone with its own key, and the key is only in the invitation link, after the `#`, which browsers don't send to servers. The relay stores the latest encrypted copy of each shared note until sharing is stopped. How it all works: [docs/plans/shared-notes.md](../docs/plans/shared-notes.md).

## Set it up

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/comcinco/Open-Keep_kdrive/tree/main/share-server)

1. Press the button and sign in to Cloudflare, or create a free account. It also asks to connect GitHub, to keep its own copy of this folder.
2. When it asks for `ACCESS_CODE`, make up a password. Open Keep asks for it before someone can share notes through your server. People who are only invited to a note don't need it.
3. When it's done, Cloudflare shows the address, such as `https://open-keep-share.yourname.workers.dev`.
4. In Open Keep, go to **Settings → Shared notes** and enter that address and the access code.

From a terminal instead:

```bash
npm install
npx wrangler login
npx wrangler secret put ACCESS_CODE
npm run deploy
```

## Share a note

Open the note, press the share button and choose **Share with other people**. Send the invitation, or let the other person scan the code. Everyone needs a version of Open Keep that has shared notes.

Anyone who has the invitation can read and change the note. To take someone's access away, stop sharing and share the note again.

## Develop

```bash
npm run dev    # http://localhost:8787, with local storage
npm test       # starts the server locally and checks the whole protocol
```
