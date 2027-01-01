import { describe, expect, it } from "vitest";
import { mapTime, tutorialSrc } from "@/lib/tutorial";

describe("tutorial video language switch", () => {
  it("maps a moment of one version onto the same moment of the other", () => {
    expect(mapTime(60, "bn", "en")).toBeCloseTo(60.44); // "ask the assistant" part
    expect(mapTime(60.44, "en", "bn")).toBeCloseTo(60);
    expect(mapTime(0, "bn", "en")).toBe(0);
    expect(mapTime(3, "en", "en")).toBe(3);
  });
  it("points at the right file", () => {
    expect(tutorialSrc("en")).toBe("/videos/tutorial-en.mp4");
  });
});
