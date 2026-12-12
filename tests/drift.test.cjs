const t = require("node:test"),
  a = require("node:assert/strict"),
  d = require("../web/engine"),
  s = require("../web/stats");
t("identical distributions have no shift", () => {
  let x = [1, 1, 3, 6];
  const r = d.compare(x, x);
  a.equal(r.psi, 0);
  a.equal(r.ks, 0);
});
t("KS handles ties and separated samples", () => {
  a.equal(d.ks([0, 0, 2], [2, 2, 3]), 2 / 3);
  a.equal(d.ks([1, 1], [2, 2]), 1);
});
t("source classifier uses held-out data", () => {
  let r = d.run(...d.demo(2, 150));
  a.ok(r.auc > 0.9);
  a.equal(r.rows[0].name, "Latency ms");
});
t("rejects reordered columns", () => {
  let [a1, b] = d.demo();
  b = { ...b, columns: b.columns.slice().reverse() };
  a.throws(() => d.run(a1, b));
});
t("example CSV round trips", () => {
  let x = d.demo()[0];
  a.deepEqual(
    s.parseCSV([x.columns, ...x.data].map((r) => r.join(",")).join("\n")),
    x,
  );
});
t("neutral score for tied predictions", () =>
  a.equal(s.roc([1, 1], [0, 1]).auc, 0.5),
);
