# Phase 3: Admin dashboard (frontend only)

A dark admin area at `/admin` where you can edit everything on the site. The channel page and memory pages stay exactly as they are, but they now read from your edited content, so changes show up straight away.

## How saving works (until Phase 4)
- Text, settings and small details save in this browser, so they survive a refresh. They are not visible on other devices yet.
- **Uploaded photos** are stored in the browser's larger file storage, so they survive a refresh with no size squeeze.
- **Uploaded videos and music** last only until the page is closed.
- Every upload shows a "Temporary until Phase 4" tag.
- **After a refresh:** any video or music that has expired shows a friendly "This file needs to be uploaded again" warning, in the admin and quietly on the public page. Broken links are flagged too.
- Pasted links (URLs) are kept permanently.
- "Reset to original" buttons are available per section, plus one that resets everything. Each asks you to confirm first.
- A reset also clears the uploaded files that belonged to that section, so nothing stale is left behind.
- The four video IDs are fixed. They can't be deleted or renamed.

## Sidebar (collapsible; becomes a drawer on phones)
Overview · Channel Profile · Video Management · Media Library · Poems & Captions · Music Library · Website Settings · Preview Website · Return to Channel

## Sections
1. **Overview**
   - Profile picture and channel name
   - Counts of videos, frames, photos, video clips, poems and music tracks
   - Quick buttons: Edit profile, Edit videos, Manage media
2. **Channel Profile**
   - Edit name, username, description, subscriber count and site name
   - Profile picture and banner, each with:
     - Upload, or paste a link
     - Preview
     - Replace and remove
3. **Video Management**
   - The four videos as rows, each with a thumbnail preview
   - Edit title, category, description, thumbnail, duration (mm:ss), views and upload date
   - Move up/down to reorder; the channel's "Latest/Popular/Oldest" sorting still works
   - Reset videos
   - No add or delete — there are always exactly four
4. **Media Library**
   - Pick a memory, then see its frames in order with previews
   - Add a frame (upload a photo or video, or paste a link)
   - Replace or delete a frame
   - Move frames up/down
   - Edit caption, date and description
   - "Restore original frames" brings back the default counts: Food 4, Adventures 5, Sea 3, Birthday 4
5. **Poems & Captions**
   - Pick a memory, then edit the poem title and text
   - Text is one box; blank lines become stanza breaks
   - Edit each frame's caption and description
   - A live preview next to the editor, styled like the real page
6. **Music Library**
   - For each memory:
     - Edit title and artist
     - Upload a file or paste a link
     - Turn music on/off
     - Preview player, which never plays by itself
     - Remove or replace the track
7. **Website Settings** — stored now, used in later phases:
   - Website title
   - Birthday PIN (placeholder 0000) and an admin password placeholder, both clearly marked "not secure until Phase 4"
   - Final relationship question, YES text, NO text
   - Number of NO attempts, with one editable message per attempt (the list grows or shrinks with the number)
   - YES celebration message and NO confirmation message
8. **Preview Website**
   - Opens the channel with a thin "Previewing edits — Back to Admin" bar at the top
   - You stay in the admin and keep your edits

Saving shows a small toast confirmation. Deleting or resetting asks you to confirm first. Lists show friendly messages when they're empty.

## Technical details
- `src/data/channel.ts` stays the source of the original defaults. It gains a `SiteSettings` type plus defaults, and `channelName`/`siteName` stay on `ChannelProfile`. The shapes stay ready to become database tables later.
- New `src/store/content-store.tsx`:
  - A React context plus reducer holding `{ channel, videos, settings }`
  - Saved to localStorage with a version key
  - Typed actions: updateChannel, updateVideo, moveVideo, add/update/remove/moveFrame, updatePoem, updateMusic, updateSettings, plus resets per section and for everything
  - To avoid hydration mismatches, the server render and first client render use the defaults; saved data loads after mounting
- Changes to public pages:
  - `index.tsx`, `watch.$videoId.tsx` and `AppShell` read from the store hook instead of importing the data directly. The UI components stay unchanged and still take props.
  - The watch loader only checks that the id is one of the four fixed ids.
- Media references:
  - Each one is stored as `src` plus optional `{ kind: "url" | "idb" | "blob", key?, temporary? }`
  - New `src/lib/media-store.ts`:
    - Image files go into IndexedDB (key `img:<uuid>`) and are turned back into object URLs on load
    - Videos and audio use session-only blob URLs (`kind: "blob"`)
    - After a reload those blob references are marked expired, and the UI shows the re-upload warning
  - A `useMediaStatus` hook checks pasted URLs on load (by trying to load the image, video or audio) and flags any that fail
  - Resetting or removing an item deletes its IndexedDB entries
- Video ids are a fixed `const` tuple; the reducer ignores any id change or deletion.
- Admin routes:
  - `src/routes/admin.tsx` is the layout: shadcn Sidebar plus Outlet, with the Toaster mounted in the root
  - Child pages: `admin.index.tsx`, `admin.profile.tsx`, `admin.videos.tsx`, `admin.media.tsx`, `admin.poems.tsx`, `admin.music.tsx`, `admin.settings.tsx`
  - Each page has its own head metadata with noindex
- Preview: a `?preview=1` search param on the public routes shows the return bar.
- Shared admin pieces: `ImageField` (upload/link/preview/remove), `MediaPreview`, `ConfirmButton` (AlertDialog) and `Section` card. Any missing shadcn ui components (sidebar, input, textarea, switch, alert-dialog, sonner, select, label) get added.
- Tests:
  - The reducer keeps exactly four videos
  - Moving videos and frames reorders them correctly
  - Restoring frames brings back 4/5/3/4
  - Resets restore defaults
  - The NO-attempt message list resizes when the attempt count changes
  - Poem text and line conversion keeps blank lines
- A Playwright check covering:
  - Edit the profile name and confirm the channel page updates
  - Edit a video title, caption and poem and confirm the watch page updates
  - Reorder videos and frames
  - Reset
  - Open the preview and come back
  - The existing pages still work
