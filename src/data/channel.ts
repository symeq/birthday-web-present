/**
 * Single source of truth for all channel + video content.
 * Every image is a plain URL string so a future Admin dashboard can swap it
 * for an uploaded file URL without touching UI components.
 */
import bannerImg from "@/assets/channel-banner.jpg";
import avatarImg from "@/assets/channel-avatar.jpg";
import foodImg from "@/assets/thumb-food.jpg";
import dateImg from "@/assets/thumb-date.jpg";
import beachImg from "@/assets/thumb-beach.jpg";
import birthdayImg from "@/assets/thumb-birthday.jpg";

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

/** Phase 2: a memory page is a sequence of frames. */
export type MemoryFrame = {
  id: string;
  type: "photo" | "video";
  mediaUrl: string;
  caption?: string;
  durationSeconds?: number; // how long a photo frame stays on screen
};

export type Poem = {
  title?: string;
  lines: string[];
  author?: string;
};

export type BackgroundMusic = {
  title: string;
  artist?: string;
  audioUrl: string;
  startAtSeconds?: number;
};

export type Video = {
  id: string;
  title: string;
  description: string;
  thumbnailUrl: string;
  durationSeconds: number;
  views: number;
  uploadedAt: string; // ISO date
  // Phase 2 content (empty for now)
  frames: MemoryFrame[];
  poem?: Poem;
  music?: BackgroundMusic;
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
    description: "Every late-night supper and every new place we tried together.",
    thumbnailUrl: foodImg,
    durationSeconds: 754,
    views: 12400,
    uploadedAt: "2026-03-12",
    frames: [],
  },
  {
    id: "favourite-person",
    title: "A Day With My Favourite Person",
    description: "Just an ordinary day — which is my favourite kind with you.",
    thumbnailUrl: dateImg,
    durationSeconds: 1098,
    views: 8900,
    uploadedAt: "2026-06-21",
    frames: [],
  },
  {
    id: "beach-memories",
    title: "Memories by the Beach 🌊",
    description: "Salt air, sandy feet and the best sunset we've ever seen.",
    thumbnailUrl: beachImg,
    durationSeconds: 512,
    views: 23100,
    uploadedAt: "2026-08-30",
    frames: [],
  },
  {
    id: "happy-birthday",
    title: "HAPPY BIRTHDAY, MY LOVE! 🎂",
    description: "Made just for you. Happy birthday.",
    thumbnailUrl: birthdayImg,
    durationSeconds: 365,
    views: 1,
    uploadedAt: "2026-11-07",
    frames: [],
  },
];

export const getVideo = (id: string) => videos.find((v) => v.id === id);
