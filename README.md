# Shiftglass
 
**Trace a metric reversal.** Find a case where every group improves but the total drops. Separate the effect of performance from a change in mix.

[Live demo](https://shiftglass-rafay.netlify.app/) · [Technical notes](GUIDE.md) · [Release notes](RELEASE.md)

![Shiftglass workspace](preview.webp)

## Try it

Move the traffic mix slider until the overall result flips direction.

## Approach

Decomposition uses baseline cohort weights to isolate within-group change, then applies the new weights at the later rates. The two terms add to the total change. These are descriptive comparisons, not causal estimates.

The companion **Drift monitor** view lets you explore a second workflow. Compare snapshots, rank changing features and measure how easily a model can tell two datasets apart.

## Run locally

Serve the static directory with Python 3 and open [localhost](http://127.0.0.1:8000/).

    python -m http.server 8000 --bind 127.0.0.1 --directory web

Run the 8 checks with Node.js 22 or newer.

    npm test

## Layout

- `web/core.js` implements the new experiment, with interaction and rendering in `web/tool.js`.
- `web/lab.html` contains the companion workspace.
- `tests/` includes automated numerical and behavior checks.
- `GUIDE.md` documents the method, limitations and data.

Inputs are processed locally. No hosted API, secret or package installation is required for the demo. See the bundled notices for font, icon and data credits.

Part of Rafay Qureshi’s studio. Built with AI assistance.
