import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { grooveHits } from "./groove.ts";

describe("groove", () => {
  const midis = [60, 64, 67];

  it("holds one attack across the four clicks", () => {
    const hits = grooveHits("hold", midis, 0.5);
    assert.equal(hits.length, 1);
    assert.equal(hits[0].at, 0);
    assert.deepEqual(hits[0].midis, midis);
  });

  it("gives each click its own attack", () => {
    const hits = grooveHits("pulse", midis, 0.5);
    assert.deepEqual(
      hits.map((hit) => hit.at),
      [0, 0.5, 1, 1.5],
    );
    assert.ok(hits.every((hit) => hit.midis.length === 3));
  });

  it("breaks the chord into one note per click", () => {
    const hits = grooveHits("arp", midis, 0.5);
    assert.equal(hits.length, 4);
    assert.ok(hits.every((hit) => hit.midis.length === 1));
    assert.equal(hits[0].midis[0], 60);
  });

  it("strums more than once per click", () => {
    const hits = grooveHits("strum", midis, 0.5);
    assert.ok(hits.length > 4);
    assert.equal(hits[0].at, 0);
    assert.equal(hits[1].at, 0.5);
  });
});
