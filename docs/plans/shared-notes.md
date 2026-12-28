# Share single notes with other people

**Status:** Implemented 2026-12-28; tested with two browser profiles against a local relay, not yet between two phones.

## The request

One Open Keep user shares one note with another, both can edit it, and it stays in sync, whatever cloud storage each of them uses, or none.

## The design

Cloud sync can't do this: it's one encrypted file with every note, in one person's storage. A kDrive folder shared with someone else doesn't help either: they'd need an Infomaniak account, and [Infomaniak](https://www.infomaniak.com/en/support/faq/2859/understanding-internal-and-external-sharing-on-kdrive) gives external users access only through its website.

So a shared note goes through a **relay** ([share-server/](../../share-server/)), a Cloudflare Worker that each group runs itself, with one Durable Object per note. It holds the latest encrypted copy and a revision number.

- **Keys.** Each shared note has a random 256-bit key, unrelated to the user's PIN or master key. HKDF derives an AES-256-GCM key and an access token from it. The relay stores a hash of the token and never gets the key.
- **Invitation.** `https://<relay>/i/<share id>#<key>`. The relay's page for it hands the link to the app as `openkeep://join?link=…`. The app asks before fetching or adding anything, since any app can open such an address.
- **Permissions.** Whoever has the invitation can read and write. Only the device that shared the note has the owner token, which stops sharing for everyone and deletes the content from the relay. Removing one person means stopping and sharing again.
- **What's shared.** Title, body and list type. Labels, colour, pin, archive, reminder and images stay personal.
- **Sync.** A write names the revision it's based on, and is refused with the newer copy if there is one. The device merges and tries again.
- **Merge.** Three-way and line by line ([merge.ts](../../src/lib/shared-notes/merge.ts)), against the last copy both sides agreed on. When two people reword the same line, both wordings stay. If one of them turned the note into a list, or back, while the other edited it, the second person's version is kept as a separate note.

## Rules worth knowing

- The link between a note and its share is in `localStorage` ([store.ts](../../src/lib/shared-notes/store.ts)), so it's per device. Someone's second device opens the invitation too. The shared data carries the note's id, so it links to the note cloud sync already brought instead of making a duplicate.
- Shared notes sync before cloud sync does. Cloud sync keeps only the latest copy of a note, so this device's should hold the others' changes first.
- A note open in the editor is replaced only between edits ([open-editor.ts](../../src/lib/shared-notes/open-editor.ts)). Otherwise the change waits until the edit is done or the editor closes.
- A shared note in the Bin is paused. Deleting it for good leaves the share, without affecting anyone else.
- An existing note with the id an invitation names is never uploaded: if its text differs, it's kept as a copy.
- Changes arrive within about 20 seconds while the app is on screen, and on opening it. There are no push notifications.

## Limits

An encrypted note can be up to 1 MB. Cloudflare's free plan allows [100,000 requests a day](https://developers.cloudflare.com/workers/platform/pricing/); each shared note uses three a minute per device with the app open.
