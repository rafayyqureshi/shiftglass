# Shiftglass

Decomposition uses baseline cohort weights to isolate within-group change, then applies the new weights at the later rates. The two terms add to the total change. These are descriptive comparisons, not causal estimates.

## Lab companion

Open [Drift monitor](web/lab.html) for the separate Driftbench workspace. The following notes refer to that companion.

## Monitoring design

Compare a reference snapshot and a later batch of numeric features without uploading them. The synthetic demo intentionally shifts latency, session length and discount behavior. The dashboard shows the change in each feature and the separability of the entire batch.

1. Load two plain CSVs with 30–4,000 rows per file and 1–20 numeric columns in the same order. Use plain text headers starting with a letter. Exclude identities, timestamps, missing values and labels.
2. Inspect the ranked PSI table, then select a feature to compare the reference and current histograms. Vary the shared bin count.
3. Adjust the review threshold and download an aggregate JSON report. It includes local filenames, bin counts, means, deviations, KS distances and the domain AUC.

## Under the hood

The empirical two-sample KS statistic finds the maximum CDF gap, handling tied observations together. Population Stability Index sums (q − p) log(q / p) over pooled equal-width bins, adding a half-count before normalizing. A deterministic five-fold logistic classifier tries to distinguish the source batches. Each fold estimates feature means and scales on its training rows. AUC groups tied scores before trapezoidal integration.

Thresholds are adjustable heuristics. A linear classifier can miss changes in interactions, and random folds assume independent rows. PSI is sensitive to binning, sample size and extreme values. Feature drift does not establish performance degradation. An interview extension would use time-based folds and compare actual residuals once outcome labels arrive.

Tests cover tie handling, schema mismatches, known shifts and round trips. [Cross-validation reference](https://scikit-learn.org/stable/modules/cross_validation.html)
