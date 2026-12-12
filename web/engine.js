const Drift = (() => {
  const S = typeof module !== "undefined" ? require("./stats.js") : Stats;
  function demo(shift = 1, n = 420) {
    const rng = S.random(97),
      noise = () =>
        Math.sqrt(-2 * Math.log(1 - rng())) * Math.sin(2 * Math.PI * rng());
    const columns = [
      "Latency ms",
      "Cart value",
      "Visit length",
      "Page views",
      "Discount pct",
      "Repeat visits",
      "Basket units",
    ];
    const generate = (k) =>
      Array.from({ length: n }, () =>
        [
          115 * Math.exp(0.24 * noise() + 0.31 * k),
          Math.max(2, 64 + 25 * noise() + 6 * k),
          Math.max(1, 9 + noise() * 2.3 - 1.25 * k),
          Math.round(Math.max(1, 11 + 4 * noise() + 0.3 * k)),
          Math.max(0, 12 + 5 * noise() + 3.8 * k),
          Math.round(Math.max(0, 3 + noise() * 1.6)),
          Math.round(Math.max(1, 4 + noise() * 1.5 - 0.12 * k)),
        ].map((v) => +v.toFixed(2)),
      );
    return [
      { columns, data: generate(0) },
      { columns, data: generate(shift) },
    ];
  }
  function ks(a, b) {
    const x = [...a].sort((a, b) => a - b),
      y = [...b].sort((a, b) => a - b);
    let i = 0,
      j = 0,
      d = 0;
    while (i < x.length || j < y.length) {
      const v = Math.min(x[i] ?? Infinity, y[j] ?? Infinity);
      while (x[i] <= v) i++;
      while (y[j] <= v) j++;
      d = Math.max(d, Math.abs(i / x.length - j / y.length));
    }
    return d;
  }
  function compare(a, b, bins = 14) {
    const lo = Math.min(...a, ...b),
      hi = Math.max(...a, ...b),
      step = (hi - lo || 1) / bins;
    function hist(arr) {
      const h = Array(bins).fill(0);
      arr.forEach((v) => h[Math.min(bins - 1, Math.floor((v - lo) / step))]++);
      return h;
    }
    const u = hist(a),
      v = hist(b);
    const psi = S.sum(
      u.map((n, i) => {
        const p = (n + 0.5) / (a.length + 0.5 * bins),
          q = (v[i] + 0.5) / (b.length + 0.5 * bins);
        return (q - p) * Math.log(q / p);
      }),
    );
    return {
      lo,
      hi,
      step,
      u,
      v,
      psi,
      ks: ks(a, b),
      before: S.mean(a),
      after: S.mean(b),
      stdA: S.std(a),
      stdB: S.std(b),
    };
  }
  function domain(a, b) {
    const rng = S.random(36),
      sets = [S.shuffle(a, rng), S.shuffle(b, rng)],
      scores = [];
    for (let fold = 0; fold < 5; fold++) {
      const tr = [],
        y = [],
        tx = [],
        ty = [];
      sets.forEach((x, k) =>
        x.forEach((row, i) => {
          if (i % 5 === fold) {
            tx.push(row);
            ty.push(k);
          } else {
            tr.push(row);
            y.push(k);
          }
        }),
      );
      const scaler = S.standardize(tr),
        m = S.logistic(tr.map(scaler.apply), y, 75);
      scores.push(S.roc(tx.map(scaler.apply).map(m.predict), ty).auc);
    }
    return S.mean(scores);
  }
  function run(A, B, bins = 14) {
    if (A.columns.join("|") !== B.columns.join("|"))
      throw Error("Columns and order must match in both files.");
    const a = A.data,
      b = B.data;
    const rows = A.columns
      .map((name, i) => ({
        name,
        ...compare(
          a.map((r) => r[i]),
          b.map((r) => r[i]),
          bins,
        ),
      }))
      .sort((x, y) => y.psi - x.psi);
    return { rows, auc: domain(a, b), na: a.length, nb: b.length };
  }
  return { demo, compare, domain, run, ks };
})();
if (typeof module !== "undefined") module.exports = Drift;
