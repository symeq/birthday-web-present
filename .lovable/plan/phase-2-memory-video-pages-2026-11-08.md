# Phase 2: Memory video pages

The channel page stays exactly as it is. Clicking any of the four videos opens a full "watch" page instead of the current "coming soon" screen.

## Naming
Your brief gives each video a second name (Food Memories, Our Little Adventures, Somewhere by the Sea, A Day Just for You). The thumbnails keep your Phase 1 titles. These second names show as a small category label above the title on each watch page.

## What each watch page shows
**Desktop:** a large 16:9 viewer on the left with the details and poem below it. On the right, the music player sits above an "Up next" list of the other three memories.
**Mobile:** a full-width viewer at the top, then a small music bar right under it, then the details and poem. No long scrolling to reach the music.

- **Viewer**
  - Previous and Next arrows, plus swipe on phones
  - A "2 / 5" counter and small progress dots
  - Smooth slide/fade between frames
  - Video frames play with normal playback controls. They pause when you move to another frame.
- **Caption bar** under the viewer: the current frame's caption, plus a date and short note when there is one. It changes with each frame.
- **Details**
  - Title, views and upload date
  - The category label
  - Description in a grey box (YouTube style)
  - Back to channel button
- **Music**
  - Play/pause, volume slider, progress bar, track title and artist
  - Never starts by itself
  - Only one song plays at a time, and the music stops when you leave the page
- **Poem**: its own section in readable type that keeps your line breaks.
- **Last frame**: a quiet "You've reached the end of this memory" line, with links back to the channel and to the next memory.

## Frame counts (exact)
- Food: 4
- Adventures: 5
- Sea: 3
- Birthday: 4

Each memory includes one short placeholder video clip, so you can test video playback. The rest are photos.

## Placeholder content
- New AI photos that match each theme.
- Short silent clips made from those photos.
- Captions, a poem and a soft placeholder music track for each memory. You'll swap in real ones later.

## Technical details
- `src/data/channel.ts`: the Video type gains `category`, `mediaFrames[]` ({id, type: "image"|"video", src, caption, date?, description?}), `poem` ({title?, lines[]}) and `music` ({title, artist?, src, enabled}). Frame order is set by the order in the list, so it can be rearranged. All URLs are plain strings, ready for admin uploads later.
- New components:
  - `MediaViewer` (Framer Motion AnimatePresence, keyboard arrows, swipe)
  - `FrameCaption`
  - `VideoDetails`
  - `PoemBlock`
  - `MusicPlayer`, built on a small shared audio hook that only plays one track at a time and only after a click
  - `UpNextList`
- Assets:
  - About 12 new generated photos in src/assets
  - 4 short clips made from those photos with ffmpeg
  - 4 gentle ambient tracks synthesized with ffmpeg
  - The clips and music are uploaded with lovable-assets, and the app links to them
- `src/routes/watch.$videoId.tsx` is rewritten with this layout. Each page gets its own title and description in the page metadata.
- Tests:
  - Each video has the exact number of frames
  - Every thumbnail link points to a page that exists
  - The frame counter moves forward and back without going past either end
  - Music starts paused
- I'll check the result with Playwright on desktop and mobile:
  - Clicking each video opens the right page
  - Captions update when you change frames
  - Video and music controls work
  - No sound plays on load
  - The channel page still works as before
