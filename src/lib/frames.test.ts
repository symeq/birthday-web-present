import { describe, expect, it } from "vitest";
import { videos } from "@/data/channel";
import { routeTree } from "@/routeTree.gen";
import { createRouter } from "@tanstack/react-router";
import { QueryClient } from "@tanstack/react-query";
import { stepFrame } from "./frames";

const count = (id: string) => videos.find((v) => v.id === id)?.mediaFrames.length;

describe("memory frames", () => {
  it("Food has exactly 4 frames", () => expect(count("food-adventures")).toBe(4));
  it("Adventures has exactly 5 frames", () => expect(count("favourite-person")).toBe(5));
  it("Sea has exactly 3 frames", () => expect(count("beach-memories")).toBe(3));
  it("Birthday has exactly 4 frames", () => expect(count("happy-birthday")).toBe(4));

  it("never steps before the first or past the last frame", () => {
    expect(stepFrame(0, -1, 4)).toBe(0);
    expect(stepFrame(3, 1, 4)).toBe(3);
    expect(stepFrame(1, 1, 4)).toBe(2);
  });

  it("every video has a watch page", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
    for (const v of videos) {
      expect(router.matchRoutes(`/watch/${v.id}`).at(-1)?.routeId).toBe("/watch/$videoId");
    }
  });
});
