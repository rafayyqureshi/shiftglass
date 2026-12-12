const test = require("node:test"),
  assert = require("node:assert/strict"),
  C = require("../web/core.js");
test("detects reversal", () => {
  let s = C.explain(12, 3, 14, 4, 0.75, 0.2);
  assert.ok(s.flip);
  assert.ok(Math.abs(s.delta - s.mix - s.within) < 1e-8);
});
test("fixed weights remove mix term", () => {
  assert.equal(C.explain(1, 2, 3, 4, 0.5, 0.5).mix, 0);
});
