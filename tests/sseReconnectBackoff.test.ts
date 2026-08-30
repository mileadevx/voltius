import { test, expect } from "vitest";
import { computeSseReconnectDelay } from "../src/services/sync.ts";

// AEGIS-0011: pins the pure delay policy used by the SSE reconnect loop
// (base 5 s doubling to a 60 s cap, ±20 % jitter). The ≥30 s stability reset
// lives in the loop's closure state and is not asserted here.

const noJitter = () => 0.5; // jitter multiplier exactly 1.0

test("first failed reconnect waits the 5 s base", () => {
  expect(computeSseReconnectDelay(1, noJitter)).toBe(5_000);
  // attempt 0 is the loop's post-reset state — also base, no off-by-one
  expect(computeSseReconnectDelay(0, noJitter)).toBe(5_000);
});

test("delay doubles with each consecutive failure", () => {
  expect(computeSseReconnectDelay(2, noJitter)).toBe(10_000);
  expect(computeSseReconnectDelay(3, noJitter)).toBe(20_000);
  expect(computeSseReconnectDelay(4, noJitter)).toBe(40_000);
});

test("delay is capped at 60 s", () => {
  expect(computeSseReconnectDelay(5, noJitter)).toBe(60_000);
  expect(computeSseReconnectDelay(50, noJitter)).toBe(60_000);
});

test("jitter stays within ±20 % and the cap beats jitter", () => {
  expect(computeSseReconnectDelay(1, () => 0)).toBe(4_000);
  expect(computeSseReconnectDelay(1, () => 1)).toBe(6_000);
  expect(computeSseReconnectDelay(9, () => 1)).toBe(60_000);
});
