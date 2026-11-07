# Phase 1: Personal video channel (frontend only)

A private, YouTube-style dark channel page for the birthday surprise. No backend, login or admin yet.

## What you'll see
- **Top bar**: menu button, original logo/name (placeholder "OurTube"-style wordmark, not YouTube's), centered search with search button, bell with badge, round profile photo.
- **Left sidebar** (collapsible): Home, Shorts, Subscriptions | You, Your channel, History, Playlists, Watch later, Liked videos. Collapses to a narrow icon strip on desktop; on mobile becomes a slide-out drawer plus a bottom tab bar.
- **Channel header** (matches your first screenshot): wide rounded banner, large circular profile photo, channel name with check mark, @username · subscribers · video count, short description with "...more" (opens a small About panel), and Subscribe, Join, Community buttons. Subscribe toggles to "Subscribed".
- **Tabs**: Home, Videos (selected by default), Live, Playlists, Posts, Store, with the white underline indicator. Non-Videos tabs show a simple empty state.
- **Sort chips**: Latest, Popular, Oldest — reorder the videos for real.
- **Exactly four videos** in a 3-column grid (fourth on row two): thumbnail with duration badge, title, views · upload date, three-dot menu. Titles exactly as given. Tablet: 2 columns; mobile: full-width stacked like the YouTube app.
- Clicking a video opens a simple placeholder page (`/watch/<id>`) with a "coming in Phase 2" message and back link.

## Look
- Background #0f0f0f, charcoal #272727 for chips/buttons/search, white text, grey #aaaaaa secondary text, Roboto font.
- Subtle fades only (Framer Motion). No hearts, glows or gradients.
- Placeholder photos (food, date, beach, birthday, banner, avatar) generated and stored with the app.

## Technical details
- `src/data/channel.ts`: single mock data file (channel profile, banner, avatar, videos with title/description/duration/views/date/thumbnail) shaped for later Lovable Cloud tables.
- Components: `AppShell` (TopBar, Sidebar, MobileNav), `ChannelHeader`, `ChannelTabs`, `SortChips`, `VideoGrid`, `VideoCard` — all receive data via props.
- Routes: `/` channel page, `/watch/$videoId` placeholder. Head metadata per route.
- Install `framer-motion`. Theme tokens in `src/styles.css`.
- Small test for the sort rules (Latest/Popular/Oldest order).
