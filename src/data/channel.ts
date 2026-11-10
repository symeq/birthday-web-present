/**
 * Single source of truth for all channel + video content.
 * Every image/video/audio is a plain URL string so a future Admin dashboard
 * can swap it for an uploaded file URL without touching UI components.
 * Frame order = array order, so rearranging frames is just reordering the list.
 */
import bannerImg from "@/assets/channel-banner.jpg";
import avatarImg from "@/assets/channel-avatar.jpg";
import foodImg from "@/assets/thumb-food.jpg";
import dateImg from "@/assets/thumb-date.jpg";
import beachImg from "@/assets/thumb-beach.jpg";
import birthdayImg from "@/assets/thumb-birthday.jpg";
import food2 from "@/assets/frames/food-2.jpg";
import food3 from "@/assets/frames/food-3.jpg";
import adv2 from "@/assets/frames/adv-2.jpg";
import adv3 from "@/assets/frames/adv-3.jpg";
import adv4 from "@/assets/frames/adv-4.jpg";
import sea2 from "@/assets/frames/sea-2.jpg";
import bday2 from "@/assets/frames/bday-2.jpg";
import bday3 from "@/assets/frames/bday-3.jpg";
import clipFood from "@/assets/media/clip-food.mp4.asset.json";
import clipAdv from "@/assets/media/clip-adventures.mp4.asset.json";
import clipSea from "@/assets/media/clip-sea.mp4.asset.json";
import clipBday from "@/assets/media/clip-birthday.mp4.asset.json";
import musicFood from "@/assets/media/music-food.mp3.asset.json";
import musicAdv from "@/assets/media/music-adventures.mp3.asset.json";
import musicSea from "@/assets/media/music-sea.mp3.asset.json";
import musicBday from "@/assets/media/music-birthday.mp3.asset.json";

export type ChannelProfile = {
  name: string;
  handle: string;
  verified: boolean;
  subscriberCount: number;
  description: string;
  bannerUrl: string;
  avatarUrl: string;
  siteName: string;
  joinedDate: string; // ISO
  location?: string;
};

export type MediaFrame = {
  id: string;
  type: "image" | "video";
  src: string;
  caption: string;
  date?: string; // ISO
  description?: string;
};

export type Poem = {
  title?: string;
  lines: string[]; // empty string = stanza break
};

export type Music = {
  title: string;
  artist?: string;
  src: string;
  enabled: boolean;
};

export type Video = {
  id: string;
  title: string;
  category?: string;
  description: string;
  thumbnailUrl: string;
  durationSeconds: number;
  views: number;
  uploadedAt: string; // ISO date
  mediaFrames: MediaFrame[];
  poem?: Poem;
  music?: Music;
};

export const channel: ChannelProfile = {
  siteName: "OurChannel",
  name: "Our Little World",
  handle: "@ourlittleworld",
  verified: true,
  subscriberCount: 1,
  description:
    "A tiny corner of the internet for every laugh, meal, sunset and adventure we've shared. Uploads whenever we make a new memory.",
  bannerUrl: bannerImg,
  avatarUrl: avatarImg,
  joinedDate: "2023-02-14",
  location: "Kuala Lumpur, Malaysia",
};

export const videos: Video[] = [
  {
    id: "food-adventures",
    title: "Our Food Adventures ❤️",
    category: "Food Memories",
    description: "Every late-night supper and every new place we tried together.",
    thumbnailUrl: foodImg,
    durationSeconds: 754,
    views: 12400,
    uploadedAt: "2026-03-12",
    mediaFrames: [
      { id: "f1", type: "image", src: foodImg, caption: "Our favourite night market", date: "2025-01-18", description: "You ordered for both of us, and you were right." },
      { id: "f2", type: "image", src: food2, caption: "Roti canai mornings", date: "2025-04-06" },
      { id: "f3", type: "video", src: clipFood.url, caption: "The supper we still talk about", description: "Placeholder clip — replace with a real video." },
      { id: "f4", type: "image", src: food3, caption: "Dessert always comes first", date: "2025-11-02" },
    ],
    poem: {
      title: "Second Helpings",
      lines: [
        "Across a hundred plastic tables,",
        "under strings of tired lights,",
        "I learned that every meal is better",
        "when you steal the final bite.",
        "",
        "So here's to all the plates still coming,",
        "the places we have yet to try —",
        "I'd wait in any queue, my love,",
        "if you were standing by.",
      ],
    },
    music: { title: "Warm Kitchen", artist: "Placeholder track", src: musicFood.url, enabled: true },
  },
  {
    id: "favourite-person",
    title: "A Day With My Favourite Person",
    category: "Our Little Adventures",
    description: "Just an ordinary day — which is my favourite kind with you.",
    thumbnailUrl: dateImg,
    durationSeconds: 1098,
    views: 8900,
    uploadedAt: "2026-06-21",
    mediaFrames: [
      { id: "a1", type: "image", src: dateImg, caption: "A walk with no destination", date: "2025-06-14" },
      { id: "a2", type: "image", src: adv2, caption: "Racing you (I let you win)", date: "2025-07-20" },
      { id: "a3", type: "video", src: clipAdv.url, caption: "Laughing at nothing at all", description: "Placeholder clip — replace with a real video." },
      { id: "a4", type: "image", src: adv3, caption: "Movie night, shared popcorn", date: "2025-09-05" },
      { id: "a5", type: "image", src: adv4, caption: "Counting stars until midnight", date: "2025-10-11", description: "You found the shooting star first." },
    ],
    poem: {
      title: "Ordinary",
      lines: [
        "Nothing much happened that day —",
        "a walk, a film, a sky of stars.",
        "",
        "But if I could keep one day forever,",
        "I think I'd keep the ordinary ones,",
        "because every one of them was ours.",
      ],
    },
    music: { title: "Sunday Afternoon", artist: "Placeholder track", src: musicAdv.url, enabled: true },
  },
  {
    id: "beach-memories",
    title: "Memories by the Beach 🌊",
    category: "Somewhere by the Sea",
    description: "Salt air, sandy feet and the best sunset we've ever seen.",
    thumbnailUrl: beachImg,
    durationSeconds: 512,
    views: 23100,
    uploadedAt: "2026-08-30",
    mediaFrames: [
      { id: "s1", type: "image", src: beachImg, caption: "The sunset that stopped us both", date: "2025-08-23" },
      { id: "s2", type: "image", src: sea2, caption: "Two sets of footprints", date: "2025-08-24" },
      { id: "s3", type: "video", src: clipSea.url, caption: "Waves, and you beside me", description: "Placeholder clip — replace with a real video." },
    ],
    poem: {
      title: "Tide",
      lines: [
        "The sea keeps coming back to shore,",
        "no matter how far it goes.",
        "",
        "I think that's how I love you —",
        "steady, certain, slow.",
      ],
    },
    music: { title: "Low Tide", artist: "Placeholder track", src: musicSea.url, enabled: true },
  },
  {
    id: "happy-birthday",
    title: "HAPPY BIRTHDAY, MY LOVE! 🎂",
    category: "A Day Just for You",
    description: "Made just for you. Happy birthday.",
    thumbnailUrl: birthdayImg,
    durationSeconds: 365,
    views: 1,
    uploadedAt: "2026-11-07",
    mediaFrames: [
      { id: "b1", type: "image", src: bday2, caption: "Good morning, birthday girl" },
      { id: "b2", type: "image", src: bday3, caption: "A little something for you" },
      { id: "b3", type: "video", src: clipBday.url, caption: "Make a wish", description: "Placeholder clip — replace with a real video." },
      { id: "b4", type: "image", src: birthdayImg, caption: "Here's to another year of us" },
    ],
    poem: {
      title: "For You, Today",
      lines: [
        "Another year of you —",
        "of your laugh across the room,",
        "of the way you hum when cooking,",
        "of the quiet when you're near.",
        "",
        "I made this little channel",
        "so the world (well, just you) could see",
        "every frame of every moment",
        "you've been everything to me.",
        "",
        "Happy birthday, my love.",
      ],
    },
    music: { title: "Candlelight", artist: "Placeholder track", src: musicBday.url, enabled: true },
  },
];

export const getVideo = (id: string) => videos.find((v) => v.id === id);

/** Fixed memory ids — the admin can edit content but never add, delete or rename these. */
export const VIDEO_IDS = ["food-adventures", "favourite-person", "beach-memories", "happy-birthday"] as const;
export type VideoId = (typeof VIDEO_IDS)[number];
export const isVideoId = (id: string): id is VideoId => (VIDEO_IDS as readonly string[]).includes(id);

/** Settings used by later phases (PIN gate, final question). Not secure until Phase 4. */
export type SiteSettings = {
  websiteTitle: string;
  birthdayPin: string;
  adminPasswordPlaceholder: string;
  finalQuestion: string;
  yesText: string;
  noText: string;
  noAttempts: number;
  noAttemptMessages: string[];
  yesMessage: string;
  noConfirmMessage: string;
};

export const defaultSettings: SiteSettings = {
  websiteTitle: "Our Little World",
  birthdayPin: "0000",
  adminPasswordPlaceholder: "",
  finalQuestion: "Will you stay subscribed to me forever?",
  yesText: "Yes, forever",
  noText: "No",
  noAttempts: 3,
  noAttemptMessages: ["Are you sure?", "Really really sure?", "Think about the snacks…"],
  yesMessage: "Best decision ever. Happy birthday, my love!",
  noConfirmMessage: "Nice try — the No button is just for show.",
};
