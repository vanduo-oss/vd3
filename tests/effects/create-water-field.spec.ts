import { describe, expect, it } from "vitest";
import {
  createWaterField,
  mixRgb,
  parseCssColor,
  parseRgbTriplet,
} from "../../src/effects/createWaterField";

describe("createWaterField helpers", () => {
  it("parses hex, rgb(), and comma-triplet colors", () => {
    expect(parseCssColor("#ff0000")).toEqual([1, 0, 0]);
    expect(parseCssColor("#0f0")).toEqual([0, 1, 0]);
    expect(parseCssColor("rgb(0, 0, 255)")).toEqual([0, 0, 1]);
    expect(parseRgbTriplet("255, 128, 0")).toEqual([1, 128 / 255, 0]);
    expect(parseCssColor("invalid")).toBeNull();
  });

  it("mixes RGB channels linearly", () => {
    expect(mixRgb([0, 0, 0], [1, 1, 1], 0.5)).toEqual([0.5, 0.5, 0.5]);
  });

  it("returns null gracefully when WebGL is unavailable (jsdom)", () => {
    const canvas = document.createElement("canvas");
    expect(createWaterField(canvas)).toBeNull();
  });
});
