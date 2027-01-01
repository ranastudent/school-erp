import { describe, expect, it } from "vitest";
import { mapTime, tutorialSrc } from "@/lib/tutorial";

describe("tutorial video language switch", () => {
  it("maps a moment of one version onto the same moment of the other", () => {
    expect(mapTime(48.25, "bn", "en")).toBeCloseTo(47.88); // visitor asks the assistant
    expect(mapTime(47.88, "en", "bn")).toBeCloseTo(48.25);
    expect(mapTime(0, "bn", "en")).toBe(0);
    expect(mapTime(3, "en", "en")).toBe(3);
  });
  it("points at the right file", () => {
    expect(tutorialSrc("en")).toBe("/videos/tutorial-en.mp4");
  });
});
