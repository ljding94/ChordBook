import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { sanitizeCustom, stepsFromDegrees } from "./custom.ts";

describe("custom progressions", () => {
  it("keeps a named loop of degrees", () => {
    const saved = sanitizeCustom({
      id: "mine-1",
      name: "  副歌  ",
      steps: [
        { degree: 1, roman: "wrong" },
        { degree: 5, roman: "V" },
        { degree: 6, roman: "vi" },
        { degree: 4, roman: "IV" },
      ],
    });
    assert.deepEqual(saved, {
      id: "mine-1",
      name: "副歌",
      steps: [
        { degree: 1, roman: "I" },
        { degree: 5, roman: "V" },
        { degree: 6, roman: "vi" },
        { degree: 4, roman: "IV" },
      ],
    });
  });

  it("rejects a loop that is too short or not one of ours", () => {
    assert.equal(sanitizeCustom({ id: "pop", name: "x", steps: [{ degree: 1 }, { degree: 5 }] }), null);
    assert.equal(sanitizeCustom({ id: "mine-1", name: "x", steps: [{ degree: 1 }] }), null);
    assert.equal(
      sanitizeCustom({
        id: "mine-1",
        name: "x",
        steps: [
          { degree: 1 },
          { degree: 8 },
        ],
      }),
      null,
    );
  });

  it("spells degrees with the usual roman numerals", () => {
    assert.deepEqual(
      stepsFromDegrees([1, 5, 6, 4]).map((step) => step.roman),
      ["I", "V", "vi", "IV"],
    );
  });
});