panel(
  "Conversion rate · %",
  "",
  btn("restore", "Hold mix fixed", true) +
    btn("reset", "Reset example") +
    btn("save", "↓  Report"),
  "<h2>Traffic composition</h2>" +
    slider("before", "Returning visitors · before", 0, 100, 75) +
    slider("after", "Returning visitors · after", 0, 100, 20) +
    '<div class="row">' +
    ["Returning before", "New before", "Returning after", "New after"]
      .map(
        (t, i) =>
          '<label style="width:46%;font-size:12px">' +
          t +
          ' %<input type="number" step=".1" min="0" max="100" id="v' +
          i +
          '"></label>',
      )
      .join("") +
    "</div>" +
    stat("Overall change") +
    '<p class="note" id="hint"></p>',
);
let outcome, values;
const sign = (x) => (x > 0 ? "+" : "") + fmt(x);
function draw() {
  values = seq(4, (i) => clip(+el("v" + i).value, 0, 100));
  let [a, b, c1, d] = values;
  outcome = Core.explain(
    ...values,
    +el("before").value / 100,
    +el("after").value / 100,
  );
  let { base, fixed, now, delta, mix, within, threshold, flip } = outcome;
  clear();
  let max = Math.max(1, ...values),
    y = (r) => 380 - (r / max) * 285;
  [
    [a, c1, "Returning", accent],
    [b, d, "New visitors", "#67e6ba"],
    [base, now, "All visitors", flip ? "#ff9b84" : "white"],
  ].forEach(([start, end, t, color], i) => {
    let x = 70 + i * 306;
    rect(x - 26, 30, 260, 437, "#13171a");
    label(t, x + 105, 435, color, 22, "center");
    for (let j = 0; j < 4; j++) rect(x, 380 - j * 90, 205, 1, "#293033");
    line(
      [
        [x + 16, y(start)],
        [x + 189, y(end)],
      ],
      color,
      5,
    );
    for (let [k, v] of [start, end].entries()) {
      let a = x + 16 + k * 173;
      dot(a, y(v), 9, color);
      label(fmt(v), a, y(v) - 20, color, 23, "center");
      label(k ? "Now" : "Before", a, 409, "#9da5ad", 16, "center");
    }
  });
  text("status", flip ? "Reversal detected" : "No reversal");
  text("result", sign(delta) + " pp");
  text("detail", sign(within) + " pp performance · " + sign(mix) + " pp mix");
  text(
    "hint",
    "With the old mix, the new result would be " +
      fmt(fixed) +
      "%. " +
      (threshold !== null && threshold >= 0 && threshold <= 1
        ? "The total breaks even at " +
          fmt(threshold * 100) +
          "% returning visitors."
        : "No unique break-even mix in range."),
  );
}
function refresh() {
  el("before").oninput();
  el("after").oninput();
}
function sample() {
  [12, 3, 14, 4].forEach((v, i) => (el("v" + i).value = v));
  el("before").value = 75;
  el("after").value = 20;
  refresh();
}
for (let i = 0; i < 4; i++)
  el("v" + i).oninput = (e) => {
    if (+e.target.value > 100 || +e.target.value < 0)
      e.target.value = clip(+e.target.value, 0, 100);
    draw();
  };
bind("before", draw, "%");
bind("after", draw, "%");
el("restore").onclick = () => {
  el("after").value = el("before").value;
  refresh();
};
el("reset").onclick = sample;
el("save").onclick = () =>
  save(
    "mix.json",
    JSON.stringify(
      {
        values,
        oldShare: +el("before").value,
        newShare: +el("after").value,
        ...outcome,
      },
      null,
      2,
    ),
  );
sample();
