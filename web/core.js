const Core = (() => {
  function explain(a, b, c, d, oldShare, share) {
    const base = a * oldShare + b * (1 - oldShare),
      fixed = c * oldShare + d * (1 - oldShare),
      now = c * share + d * (1 - share),
      delta = now - base;
    return {
      base,
      fixed,
      now,
      delta,
      within: fixed - base,
      mix: now - fixed,
      threshold: c === d ? null : (base - d) / (c - d),
      flip: (c - a) * delta < -1e-8 && (d - b) * delta < -1e-8,
    };
  }
  return { explain };
})();
if (typeof module !== "undefined") module.exports = Core;
