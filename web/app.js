let pair = Drift.demo(),
  names = ["Reference · synthetic", "Current · synthetic"],
  index = 0,
  report;
const pct = (x) => (x * 100).toFixed(1) + "%",
  num = (x) => Number(x.toPrecision(5)).toString();
function calculate() {
  report = Drift.run(...pair, +$("bins").value);
  index = 0;
  render();
}
function render() {
  const { rows, auc, na, nb } = report,
    f = rows[index],
    cut = +$("cut").value;
  $("cutVal").textContent = cut.toFixed(2);
  $("leftName").textContent = names[0];
  $("rightName").textContent = names[1];
  $("leftCount").textContent = na + " rows";
  $("rightCount").textContent = nb + " rows";
  kpis([
    ["Features checked", rows.length],
    ["Above threshold", rows.filter((r) => r.psi >= cut).length],
    ["Domain ROC AUC", auc.toFixed(3)],
    ["Largest KS distance", Math.max(...rows.map((r) => r.ks)).toFixed(3)],
  ]);
  $("features").innerHTML = rows
    .map(
      ({ name, psi }, i) =>
        `<button data-i="${i}" class="${i === index ? "on" : ""}"><span>${escapeHTML(name)}</span><b class="${psi >= cut ? "warn" : ""}">${psi.toFixed(3)}</b><div class="track"><i style="width:${(100 * psi) / (rows[0].psi || 1)}%"></i></div></button>`,
    )
    .join("");
  $("feature").textContent = f.name;
  $("comparison").innerHTML = [
    ["Reference", f.before, f.stdA, na],
    ["Current", f.after, f.stdB, nb],
  ]
    .map(
      (r) =>
        "<tr>" +
        r
          .map((x) => "<td>" + (typeof x === "number" ? num(x) : x) + "</td>")
          .join("") +
        "</tr>",
    )
    .join("");
  const a = f.u.map((x) => x / na),
    b = f.v.map((x) => x / nb),
    w = 606 / a.length,
    hi = Math.ceil(Math.max(...a, ...b) * 20) / 20;
  let g = "";
  for (let j = 0; j <= 4; j++) {
    const y = 235 - 54 * j;
    g += `<path stroke="var(--line)" stroke-dasharray="4 4" d="M53 ${y}H668"/><text x="43" y="${y + 4}" fill="currentColor" text-anchor="end">${pct((hi * j) / 4)}</text>`;
  }
  a.forEach((v, j) => {
    const x = 55 + w * j;
    g += `<g data-col="${j}"><rect x="${x}" y="10" width="${w}" height="230" fill="transparent"/>`;
    [v, b[j]].forEach((n, k) => {
      let h = (216 * n) / hi;
      g += `<rect x="${x + w * (0.09 + 0.43 * k)}" y="${235 - h}" width="${w * 0.39}" height="${h}" rx="2" fill="var(--${k ? "now" : "ref"})"/>`;
    });
    if (j % Math.ceil(a.length / 6) === 0)
      g += `<text x="${x}" y="257" fill="currentColor" text-anchor="middle">${num(f.lo + j * f.step)}</text>`;
    g += "</g>";
  });
  $("graph").innerHTML = g;
  const note =
    "PSI " +
    f.psi.toFixed(3) +
    "  ·  KS " +
    f.ks.toFixed(3) +
    "  ·  " +
    (f.psi >= cut ? "Review this feature" : "Below threshold");
  $("readout").textContent = note;
  $("graph").onpointermove = (e) => {
    let g = e.target.closest("[data-col]");
    if (!g) return;
    let i = +g.dataset.col;
    $("readout").textContent =
      num(f.lo + f.step * i) +
      " to " +
      num(f.lo + f.step * (i + 1)) +
      "  ·  Reference " +
      pct(a[i]) +
      "  ·  Current " +
      pct(b[i]);
  };
  $("graph").onpointerleave = () => ($("readout").textContent = note);
}
$("features").onclick = (e) => {
  let el = e.target.closest("button");
  if (el) {
    index = +el.dataset.i;
    render();
  }
};
$("cut").oninput = render;
$("bins").onchange = calculate;
$("demo").onclick = () => {
  pair = Drift.demo();
  names = ["Reference · synthetic", "Current · synthetic"];
  $("bins").value = 14;
  $("cut").value = 0.2;
  calculate();
};
$("export").onclick = () =>
  saveFile(
    "drift-report.json",
    JSON.stringify(
      {
        snapshots: names,
        threshold: +$("cut").value,
        bins: +$("bins").value,
        method:
          "Equal-width PSI, 0.5 pseudocount, KS and 5-fold logistic domain AUC",
        ...report,
      },
      null,
      2,
    ),
  );
$("import").onclick = () => {
  dialog(
    "Compare two snapshots",
    `<p>Select two numeric CSV files with identical headers and column order. Use 30–4,000 rows, 1–20 features and no blanks, quotes, dates or ID fields. Processing stays in this browser.</p><label>Reference CSV<input type="file" id="a" accept=".csv"></label><label>Current CSV<input type="file" id="b" accept=".csv"></label><p id="err" role="alert"></p><div class="tools"><button id="sample">Example CSV</button><button class="primary" id="apply">Compare files</button></div>`,
  );
  $("sample").onclick = () => {
    let d = Drift.demo()[0];
    saveFile(
      "snapshot.csv",
      [d.columns, ...d.data].map((r) => r.join(",")).join("\n"),
      "text/csv",
    );
  };
  $("apply").onclick = async () => {
    try {
      const files = [$("a").files[0], $("b").files[0]];
      if (!files.every((f) => f && f.size < 3000000))
        throw Error("Select both files, each smaller than 3 MB.");
      const snapshots = await Promise.all(
        files.map(async (f) => Stats.parseCSV(await f.text())),
      );
      const result = Drift.run(...snapshots, +$("bins").value);
      pair = snapshots;
      report = result;
      names = files.map((f) => f.name);
      index = 0;
      render();
      $("modal").close();
    } catch (err) {
      $("err").textContent = err.message;
    }
  };
};
$("help").onclick = () =>
  dialog(
    "Reading this dashboard",
    "<p>Start with the ranked list. Choose a feature to inspect its histogram and summary statistics. Change the bin count to test whether the apparent shift is sensitive to binning.</p><p>The threshold is a review rule you can adjust. It is not a significance test. PSI uses shared equal-width bins and adds 0.5 per bin. KS is independent of the bins.</p><p>The classifier is trained on four folds, with standardization fitted only on those rows, and evaluated on the fifth. The displayed AUC averages all five held-out scores. Export includes aggregate counts and the two filenames.</p>",
  );
calculate();
