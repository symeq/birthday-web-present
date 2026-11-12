# Phase 4: Supabase backend for OurChannel

Goal: move every edit and upload from this browser into your own Supabase project, so content survives refreshes and shows on every device, without changing the look or losing a single memory.

## 1. Current setup (what exists today)
- Original content lives in `src/data/channel.ts` (channel, 4 fixed videos, frames, poems, music, settings).
- A content store (`src/store/content-reducer.ts` + `content-store.tsx`) holds `{ channel, videos, settings }`. Public pages read `useContent()`; admin pages read `raw` and `dispatch` actions (updateChannel, updateVideo, moveVideo, add/update/remove/moveFrame, updatePoem, updateMusic, updateSettings, resets).
- Saved in localStorage under `birthday-content-v1`. Photos are stored in IndexedDB (`birthday-media`) as `idb:<key>`. Videos and music use `blob:` URLs that stop working after a refresh.
- Media addresses are plain strings, so changing where they come from does not require UI changes.
- Video IDs are a fixed list (`VIDEO_IDS`). Default frame counts are 4/5/3/4.

## 2. Connecting Supabase
- You connect your own project in Lovable: **Settings → General → External Supabase → Connect**. This can't be done from chat, so nothing starts until it's connected.
- After connecting, the generated files and these settings appear: `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY` (safe for the browser), plus `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SERVICE_ROLE_KEY` (server only).
- The service role key is used only inside server functions (loaded with a dynamic import inside the handler). It is never sent to the browser or shown in client code.

## 3. Database design
All tables get `created_at`, `updated_at` (with a trigger), RLS turned on, and explicit grants.

```text
channel_profile (singleton, id = 1)
videos (id text PK; one of the 4 fixed ids) 1──* media_frames
                                            1──1 poems
                                            1──1 music_tracks
website_settings (singleton, public fields only)
private_settings (singleton, no public access: hashed PIN, Phase 5)
user_roles (user_id, role app_role)  -- admin check
media_assets (storage path registry, optional cleanup)
```

- **channel_profile**: `id smallint PK CHECK (id = 1)`, name, handle, site_name, description, subscriber_count int ≥ 0, verified, avatar_path, banner_path, joined_date, location.
- **videos**: `id text PK CHECK (id IN ('food-adventures','favourite-person','beach-memories','happy-birthday'))`, title, category, description, thumbnail_path, duration_seconds ≥ 0, views ≥ 0, uploaded_at date, display_order smallint UNIQUE. A trigger blocks DELETE and any change to `id`; there's no INSERT grant for clients. The 4 rows are created by the migration.
- **media_frames**: `id uuid PK`, `video_id → videos ON DELETE RESTRICT`, type (`image|video`), storage_path or external_url (CHECK that exactly one is set), caption, date, description, display_order, `legacy_id text` (e.g. "f1"), plus `UNIQUE(video_id, legacy_id)` so a repeated migration doesn't create duplicates. Index on `(video_id, display_order)`.
- **poems**: `video_id PK → videos`, title, body text (blank lines = stanza breaks, same as the admin text box).
- **music_tracks**: `video_id PK → videos`, title, artist, storage_path or external_url, enabled, `needs_reupload bool`.
- **website_settings**: `id = 1`, website_title, final_question, yes_text, no_text, no_attempts (0–10), no_attempt_messages text[] (CHECK length = no_attempts), yes_message, no_confirm_message.
- **private_settings**: `id = 1`, `pin_hash text` (empty for now). No grants for anon or authenticated users, so only server code can reach it. Phase 5 will check the PIN in a server function using a hash with rate limiting. The placeholder PIN "0000" and the admin password field are **not** migrated, and the admin password field is removed from Settings (Supabase Auth replaces it).
- **user_roles** + `has_role()` security definer function, following the standard pattern.
- Additional tables recommended: `user_roles` and `private_settings` (above), and `media_assets` (path, bucket, mime, size, owner) so files nobody uses can be cleaned up safely. **Defaults** stay in code (`src/data/channel.ts`) as the source for resets, so no separate defaults table is needed.

**Ordering compatibility:** the public sort chips keep using `uploaded_at` / `views`. The "default" order uses `display_order`, which reproduces the current array order. Swapping two videos updates both rows in one database function (`move_video`) so the unique order never collides. Frames work the same way with `move_frame`.

## 4. Storage
One public-read bucket per media type. Writes are allowed for admins only.

| Bucket | Contents | Types | Max size |
|---|---|---|---|
| `channel-images` | avatar, banner | jpg, png, webp | 5 MB |
| `thumbnails` | video thumbnails | jpg, png, webp | 5 MB |
| `memory-photos` | frame photos | jpg, png, webp, heic→jpg | 10 MB |
| `memory-videos` | frame clips | mp4, webm, mov | 200 MB |
| `music` | tracks | mp3, m4a, ogg, wav | 30 MB |

- File names follow `<video_id>/<uuid>.<ext>` (channel images use `profile/<kind>-<uuid>.<ext>`). Names never repeat, so cached files never go stale.
- The database stores the **path** only. The URL is built at display time with `getPublicUrl`.
- Policies on `storage.objects`: public SELECT for these buckets. INSERT, UPDATE and DELETE only when `has_role(auth.uid(),'admin')`.
- If public buckets are blocked in the workspace, switch to private buckets with signed URLs. That's a contained change in the URL helper.
- Note: the 200 MB video limit may require raising the project-wide upload limit.

## 5. Admin sign-in and security
- `/admin/*` moves under the managed `_authenticated` layout (sign-in required), plus an admin role check in the admin layout. Non-admins see "No access" with a sign-out button.
- New public `/auth` page with email + password sign-in. Public sign-up is turned off. You'll be created as the only user, and one SQL insert gives you the admin role.
- All writes go through server functions using `requireSupabaseAuth` (RLS applies as you) or directly through the browser client under RLS. RLS: public SELECT on content tables. INSERT, UPDATE and DELETE only for `has_role(auth.uid(),'admin')`. No anon writes anywhere.
- Admin page URLs stay the same (`/admin`, `/admin/profile`, …).

## 6. Moving your Phase 3 edits (no data loss)
Done through a one-time **"Move my edits to the cloud"** screen in Admin Overview. It runs in the browser that holds the edits.

1. **Back up first:** download a JSON copy of localStorage plus a list of IndexedDB files, before anything is written.
2. **Read** the saved content with the existing `sanitize`. Saved edits always win over defaults.
3. **Upload photos:** every `idb:` image is uploaded to its bucket and the returned path replaces the token. IndexedDB entries stay until the move is confirmed.
4. **Expired videos/music:** `blob:` sources that no longer work keep their caption, title and position, are saved with no file and `needs_reupload = true`, and show the existing "needs to be uploaded again" warning in Admin. On the public page they are skipped quietly, as they are today.
5. **Write** with upserts keyed by fixed ids: channel/settings (id 1), videos (video id), frames (`video_id + legacy_id`, new frames get a stable generated legacy id first), poem/music (video id). Running it again updates rows instead of duplicating them. Uploads are keyed by a checksum so the same file isn't uploaded twice.
6. **Check:** compare row counts, frame order and caption text against the local copy, and check that every stored path loads. A side-by-side report is shown.
7. **Switch over:** only after the check passes and you confirm. Public pages then read from Supabase. Local data is kept (marked migrated) for 30 days and can be cleared with one button.

Until the move is done, public pages keep falling back to the current local/default content, so the site never goes blank.

## 7. App changes
- **Content source:** the store keeps the same `ContentState` shape and the same `useContent()` / `useContentStore()` API. Inside, it loads with TanStack Query from Supabase (`fetchContent` server function using the publishable client, public read) and the route loader calls `ensureQueryData`, so pages render on the server with real content. Admin actions become mutations with optimistic updates. The local reducer is kept to apply them, and on success the data is re-fetched.
- **Public channel and the 4 watch pages:** no visual change. They just get data from the new loader. The watch loader still checks the id against `VIDEO_IDS`.
- **Media fields** (`ImageField`, `MediaPreview`, frame/music uploads): upload to Storage with a progress bar (XHR / resumable upload for large videos), replace = upload the new file → update the row → delete the old file, remove = clear the row → delete the file. "Temporary" tags are removed.
- **MediaViewer / MusicPlayer:** take ready-made public URLs. A single audio manager makes sure only one track plays at a time (starting one pauses any other). Nothing ever plays automatically.
- **Preview mode:** unchanged behaviour. Since edits save instantly, preview shows live data, and the admin stays signed in.
- **Reset:** a server function rewrites the affected rows from `src/data/channel.ts` defaults (frames back to 4/5/3/4 with original captions; default images point to the bundled assets). Uploaded files that are no longer used are deleted. Always behind the existing confirmation.
- **Settings page:** drops the PIN and admin-password fields and shows a note: "Birthday PIN arrives in Phase 5 (stored securely)".

## 8. Loading, errors, performance
- Skeletons that match the existing cards and viewer while data loads. Route error boundaries with a friendly "Couldn't load memories — Try again" message.
- Toasts on save success and failure. Optimistic changes are rolled back on error.
- Upload progress bars. Empty states and "missing media" placeholders kept.
- `loading="lazy"` and explicit sizes on thumbnails and frames. Supabase image transforms for thumbnails if your plan supports them.
- Query cache stays fresh for 60s on public pages and updates immediately after admin edits. Paths that never change are cached for a long time.
- Network failures retry twice, then show the error state.

## 9. Order of work
1. You connect your Supabase project (Settings → External Supabase).
2. Migration: tables, constraints, triggers, grants, RLS, `has_role`, seed rows from the current defaults, plus the move functions. Then create the storage buckets and policies.
3. Admin sign-in: `/auth`, `_authenticated` layout, role check. I create your admin role once you've signed up.
4. Read path: server fetch + store backed by Query, with fallback to local data. Public pages verified unchanged.
5. Write path: admin mutations, Storage uploads, reset functions.
6. Migration screen: backup, upload, upsert, check, switch.
7. Single-audio manager, loading/error polish.
8. Tests + browser checks, then clean up the old local storage code (kept for 30 days after the switch).

## 10. Tests and acceptance
- Unit (vitest): mapping between database rows and app content in both directions; poem text ↔ lines; reset produces 4/5/3/4; migration is idempotent (a second run creates no new rows); expired blobs become `needs_reupload`; only one audio player at a time.
- SQL/RLS checks: anon cannot insert, update or delete any table or upload; non-admin signed-in user cannot write; admin can; video delete/rename is rejected; the 5th video insert is rejected.
- Browser (Playwright): `/admin` redirects to `/auth` when signed out; admin sign-in works; edit profile/video/caption/poem → visible on public pages in a fresh browser (simulates another device); add/replace/delete/reorder frames; upload photo/video/music → still there after refresh; reset; all 4 `/watch/...` routes load; preview round-trip.

## 11. Risks and protections
- **Losing local edits:** JSON backup before migrating, local data never deleted automatically, verify before switching, fallback to local data until then.
- **Duplicate rows on retry:** upserts on fixed or legacy keys, checksum-named uploads.
- **Expired temporary files:** details kept and flagged for re-upload, never dropped.
- **Secret leakage:** service role key only on the server. The PIN is never stored in plain text or readable publicly.
- **Large video uploads failing:** size limits, resumable uploads, clear error + retry.
- **Admin lockout:** sign-up disabled, admin role granted by SQL, password reset via email.
- **Public bucket policy blocked:** fall back to signed URLs.

## Technical notes
- Server reads use a publishable-key client created inside the handler (no session). Writes use `requireSupabaseAuth`. `attachSupabaseAuth` is added to `src/start.ts` without removing the existing error/CSRF middleware.
- Files touched: `src/start.ts`, `src/routes/__root.tsx` (Query client, auth listener), `src/store/*`, `src/lib/media-store.ts` (becomes a Storage helper and keeps the IndexedDB reader for migration), new `src/lib/content-api.functions.ts`, `src/lib/migrate-local.ts`, `src/lib/audio-manager.ts`, `src/routes/auth.tsx`, `src/routes/_authenticated/admin*.tsx` (moved), `src/components/admin/AdminUI.tsx`, `MediaViewer.tsx`, `MusicPlayer.tsx`, `use-audio-player.ts`, `src/data/channel.ts` (settings type drops the PIN/password fields from public settings), tests. `AGENTS.md` updated with the new data-source rule.
