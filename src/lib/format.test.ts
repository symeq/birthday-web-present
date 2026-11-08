import { describe, expect, it } from "vitest";
import { videos } from "@/data/channel";
import { sortVideos } from "./format";

describe("video sorting", () => {
  it("Latest puts the newest upload first", () => {
    expect(sortVideos(videos, "latest").map((v) => v.id)).toEqual([
      "happy-birthday", "beach-memories", "favourite-person", "food-adventures",
    ]);
  });
  it("Popular puts the most viewed first", () => {
    expect(sortVideos(videos, "popular")[0]?.id).toBe("beach-memories");
  });
  it("Oldest puts the earliest upload first", () => {
    expect(sortVideos(videos, "oldest")[0]?.id).toBe("food-adventures");
  });
  it("always shows exactly four videos", () => {
    expect(videos).toHaveLength(4);
  });
});
