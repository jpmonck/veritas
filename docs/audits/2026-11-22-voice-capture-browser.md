# Voice capture — browser verification (2026-11-22)

Closes the P3 claim that the voice-capture upload path had been exercised by
server-side tests only. Phase-2 lexicon rendering was verified separately; this
audit covers `/capture` only.

**Verdict: yes — voice capture works end to end in a real browser.** A live
`MediaRecorder` capture and a file upload both reached a `present` row in
`public.voice_captures` with the object in the private `voice-captures` bucket,
played back through a 120-second signed URL, accepted a notation and a gloss,
and deleted row-and-object together. Every failure path we could reach showed a
visible message; none was silent.

One real gap was found and fixed in code: a valid audio file whose browser-
reported type was empty (or the shared WebM/Ogg container reported as `video/`)
was refused as "not an allowed audio type". See *Fixed* below.

## Environment and method

- Production `https://www.veritasapp.au`, deployment `dpl_3U9hfzEJVeCSddW2F5QkLR38CELz`,
  state `READY`, commit `9353a3dd6f1b2335fbf1fb4651727ec01610d4f8` — i.e. the
  build under test is `main` at this audit's parent commit.
- Browser: Cursor's Chromium 150.0.7871.250 (Electron 43.8.9), real tab, real
  `MediaRecorder`, real default audio input, real network to Supabase. No curl
  and no mocked transport was used for the exercised paths.
- Account: a purpose-made confirmed account
  `audit+voice20261122192834@veritasapp.au`
  (`7379cd4c-212a-4908-8ecb-2333882cddfd`), created with the admin API and
  signed in through the site's own password form. No existing account was
  touched.
- Before the run: `voice_captures` = 0 rows, `voice-captures` bucket = 0
  objects.

### What could not be produced literally

The browser profile already had microphone permission **granted**, and Chrome
permission state cannot be changed from this agent (the CDP permission commands
are denied). So the *prompt* could not be replayed. The denied path was
exercised by replacing `navigator.mediaDevices.getUserMedia` in the page with a
rejecting `NotAllowedError` — the same rejection the browser produces on "Block"
— and then clicking the real Record button. That proves the UI's handling of a
denial; it does not prove the prompt itself renders (a platform dialog, not app
code).

## Per-path results

| Path | How exercised | What the user sees |
| --- | --- | --- |
| Success — live capture | Record → 8 s → Stop → Save, signed in | Draft "Ready to save: Live capture (0:08, reported by your browser)"; then card "Live capture · RECORDED · Stored 11/22/2026, 7:31:31 PM · 0:08 reported · 0.12 MB" with **Listen**; "1 saved" |
| Success — file upload | Synthetic 1.5 s 440 Hz WAV injected through the real `<input type="file">` via `DataTransfer`, then Save | "Ready to save: audit-voice-tone (0:02 …)"; card "audit-voice-tone · UPLOADED · … 0.02 MB"; "2 saved" |
| Success — playback | Click **Listen** | Signed URL minted; `<audio>` `readyState 4`, `paused:false`, `error:null` — it played. Button becomes "Refresh playback link". API returns `expiresInSeconds: 120` |
| Success — annotation | Typed `beh-rah-KHAH` + gloss, "Save notation and gloss" | "Saved at 7:34:10 PM."; card moves to "3 syllables" |
| Success — delete | Third capture, "Delete capture", confirm accepted | Card disappears; "2 saved"; row **and** object both gone (see evidence) |
| Permission denied | `getUserMedia` → `NotAllowedError`, real click on Record | Red alert: **"Microphone access was not granted, so nothing was recorded."** Record button returns to idle; nothing is queued |
| Oversized | 26 MB `audio/wav` through the file input | Red alert: **"That file is larger than the 25 MB limit, so nothing was added."** No draft, no request |
| Bad MIME | `notes.txt` (`text/plain`) through the file input | Red alert: **"“notes.txt” is not an allowed audio type. Allowed: WebM, Ogg, MP4/M4A, MP3 or WAV."** |
| Allowed type, not audio | Text bytes named `.wav`, `type: audio/wav` | Red alert: **"That file could not be read as audio."** (the duration probe rejects it before any request) |
| Unauthenticated | Signed out, open `/capture` | Amber status in the New capture card: **"Sign in to use voice capture. Nothing here is public."** Record and Choose a file stay enabled; clicking Record really records; Save returns the red alert **"Sign in to use voice capture."** and the draft survives, so signing in and pressing Save again works |

Server-only statuses (`409` no object uploaded, `413` oversize object, `415`
stored type mismatch) are not reachable from this UI — the client blocks each
case first — and remain covered by `tests/voice-capture/api-boundary.test.ts`.

## Database and storage evidence

Rows created (both still present, `audio_status = 'present'`):

| id | kind | path | mime | bytes | duration_ms |
| --- | --- | --- | --- | ---: | ---: |
| `f9919909-aa33-4bab-9699-165ac5051d48` | live | `7379cd4c…/f9919909…/source.webm` | `audio/webm` | 128,751 | 8,110 |
| `f62ac2c7-dcf7-46e6-968c-4b7f04fa5677` | upload | `7379cd4c…/f62ac2c7…/source.wav` | `audio/wav` | 24,044 | 1,500 |

`audio_bytes` equals the object's `metadata.size` in both cases; the annotated
row holds `phonetic_text = 'beh-rah-KHAH'`, `phonetic_normalized = 'beh-rah-khah'`,
`phonetic_syllables = {beh,rah,khah}`, `phonetic_stress = {2}`,
`annotation = 'Audit gloss — browser test row'`, `annotated_at` set.

Deleted test capture `322839dc-d7b4-4c0b-b951-16b2765803a7`: row count returned
to 2 and the bucket to 2 objects, confirming the route removes bytes before the
row.

Persistence: a full reload of `/capture` reloaded both cards from `GET
/api/capture` with no error and no status notice.

## Storage and permission layer

Bucket `voice-captures`: `public = false`, `file_size_limit = 26214400`,
`allowed_mime_types = {audio/webm, audio/ogg, audio/mp4, audio/mpeg, audio/wav,
audio/x-m4a}`. As intended.

Policies as deployed:

| Object | Policy | Verdict |
| --- | --- | --- |
| `public.voice_captures` SELECT/INSERT/UPDATE/DELETE | `auth.uid() = user_id` on all four (INSERT/UPDATE also check the personal-lexicon link belongs to the caller) | Correct: owner-only, `anon` revoked |
| `storage.objects` SELECT | `bucket_id = 'voice-captures' and (storage.foldername(name))[1] = auth.uid()::text` | Correct: a signed-in user can only read their own prefix |
| `storage.objects` INSERT | same bucket + first segment `= auth.uid()`, plus `foldername(name)[2] is not null` | Correct for cross-user isolation. Looser than the app's own shape: the second segment is not required to be a UUID and the filename is not constrained to `source.*`, so a signed-in user can write arbitrary objects under **their own** prefix. Not a cross-user hole; see *Not changed* |
| `storage.objects` DELETE | bucket + first segment `= auth.uid()` | Correct |

Uploads do not in fact rely on those object policies: the server mints signed
upload tickets with the service role for a path it chose
(`{user_id}/{capture_id}/source.{ext}`) with `upsert: false`, and re-checks the
path on finalize, playback and delete. The policies are the defence-in-depth
layer for a future client-side upload, and they are scoped per owner.

## Fixed

`components/capture/audio-mime.ts` (new) — `inferAudioMime(name, declaredType)`.
The file input used `normalizeAudioMime(file.type)`, which trusts the browser's
type string. In this browser a `.m4a` with `type: ''` was refused, and for real
users a `.webm` picked from disk commonly reports `video/webm` (WebM is a shared
audio/video container — including the Opus file this app itself records). The
new helper accepts a declared audio type first, and otherwise falls back to the
extension only when the declared type is absent, a `video/*` shared container,
or a generic binary type. A declared `text/plain` / `image/png` is still refused,
the allowlist is unchanged, and the decoded-duration probe still rejects
non-audio bytes. `components/capture/voice-capture-workspace.tsx` now calls it;
`tests/voice-capture/audio-mime.test.ts` covers the seven cases.

Not verified in production: the fix is in this commit and needs a deploy to be
exercised in a browser. It is covered by the unit test and by `tsc`.

## Defects recorded, not changed

1. **Signing in on `/capture` leaves the workspace stale.** The list loads once
   on mount; after an in-page sign-in the page still shows "Sign in to use voice
   capture. Nothing here is public." and "Nothing captured yet" until reload.
   Observed directly. The fix is a re-load when `useAuth().user?.id` changes,
   but the load lives inside the mount effect that also owns recorder cleanup, so
   moving it is not a one-liner and should be its own change.
2. **Record / Choose a file stay enabled while signed out or when the table is
   missing.** The status notice explains it, and the draft survives a 401, so
   record-then-sign-in-then-save works. Disabling the controls is a product
   choice, not an obvious bug.
3. **The recorder's catch-all message.** Every `getUserMedia` rejection — a
   `NotFoundError` (no device) and a `NotReadableError` (device busy) included —
   reads "Microphone access was not granted". Visible and not silent, but not
   precise.
4. **No server-side byte sniffing.** The client rejects bytes that do not decode
   as audio (verified), but the server trusts the declared MIME and Storage's
   metadata. A crafted POST plus a direct upload could mark a non-audio object
   `present`. Impact is limited to the caller's own private prefix.

## Not changed, needs approval

`storage.objects` INSERT on `voice-captures` could be tightened to the app's
actual shape, which would turn the backup layer into a real constraint:

```sql
drop policy if exists "Voice capture audio: owner uploads" on storage.objects;
create policy "Voice capture audio: owner uploads"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'voice-captures'
    and (storage.foldername(name))[1] = auth.uid()::text
    and (storage.foldername(name))[2] ~
      '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
    and name ~ '/source\.(webm|ogg|m4a|mp4|mp3|wav)$'
  );
```

Left alone because it changes a policy, and nothing in this run depended on it.

## Test data to remove

Two rows and two objects, all under the audit account
(`7379cd4c-212a-4908-8ecb-2333882cddfd`):

- `f9919909-aa33-4bab-9699-165ac5051d48` — `…/f9919909…/source.webm`
- `f62ac2c7-dcf7-46e6-968c-4b7f04fa5677` — `…/f62ac2c7…/source.wav`

`322839dc-d7b4-4c0b-b951-16b2765803a7` was created and deleted during the run;
it no longer exists.

Removal order matters: deleting the auth user first cascades the rows and
orphans the bytes, because `voice_captures.user_id` is `on delete cascade` and
nothing removes the objects. Delete the two captures in the app (or through the
Storage API), confirm the bucket is empty, then delete the account:

```sql
-- only after the objects are gone; expected: 0
select count(*) from storage.objects where bucket_id = 'voice-captures';
delete from auth.users where id = '7379cd4c-212a-4908-8ecb-2333882cddfd';
```

## Re-running this check

1. Create a confirmed account with the admin API; sign in through the site's
   password form on `/capture`.
2. Record 5–10 s, Stop, Save; confirm "N saved" and that
   `select audio_status, audio_bytes from public.voice_captures` says `present`
   with a size matching `storage.objects.metadata->>'size'`.
3. Inject a WAV through the file input with a `DataTransfer`; save.
4. Press Listen; confirm the `<audio>` element reaches `readyState 4` and the
   URL carries a token.
5. Replay the three refusal paths (empty type, oversize, `text/plain`) and read
   the `role="alert"` text.
6. Delete what you created in the app and check the bucket returned to its
   previous count.
