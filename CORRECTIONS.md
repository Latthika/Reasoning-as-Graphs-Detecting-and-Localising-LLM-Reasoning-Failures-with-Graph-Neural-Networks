# Corrections, 30 December 2026

We compared the paper and README with the notebooks and their saved output. This page lists what was wrong. We did not re-run any experiment.

## The main one

Some notebook text and printed messages said the networks beat the simple graph-measurement method and that the results were reliable. The saved output shows the opposite. Both networks label every test answer correct and catch 0 of 75 wrong ones.

## Paper against code

| Topic | Paper | Code and saved output |
| --- | --- | --- |
| Wrong answers in the raw data | Temperature 0.6 gives roughly 25% wrong | 8.5% in the logged batch. The 25% comes from keeping three correct answers for each wrong one |
| Where 1,948 comes from | What was left of 6,000 after filtering | The result of that 3-to-1 sampling, across six batches |
| Split | Stratified by label | Random |
| Steps | About 14,430 in total, median 7 | 9,490 in total, 4.9 on average |
| "F1 (wrong)" column | F1 for wrong answers | Weighted F1 over both classes. For the networks, F1 on wrong answers is 0 |
| Focal loss weights | 0.75 on correct, 0.25 on wrong | 0.75 on wrong, 0.25 on correct |
| Early stopping | Validation AUC-ROC | Validation loss |
| Batch size | 32 | 16 |
| Network size | About 200,000 parameters | 108,834 for the GCN |
| Link types | Four | Three. The fourth is always covered by value-reuse |
| Explanation method | Edge mask only, no node features | Node features and edges are both masked |

## Claims we no longer make

- **That GNNExplainer finds the failing step.** Its scores are almost equal across steps, and the model it explains did not detect any wrong answer.
- **The 13 of 20 hand check** in the paper, and the 60 to 70% figure in the old README. We have no saved record of this check.
- **The PR-AUC values and the t-test** (t = -2.1, p = 0.16). No saved output in this repository shows them.
- **Any result for the opening example in the paper.** It gives 64 as both the model's answer and the correct answer, so it is not a wrong answer.
- **"Novel" and "+11.8pp".** Neither has support in the results.

## A flaw we left in the code

Stages 6 and 7 use the best of three runs, and that run was picked by its test AUC-ROC. A model should never be picked with the test set. The averages in the results table use all three runs, so this does not change them.

## What changed in the repository

- README rewritten.
- A correction notice added to the paper, and our email addresses removed from it. Nothing else in the paper changed.
- Wrong statements in notebook text and printed messages corrected.
- Old sizes left over from earlier versions (292 graphs, 1,450 steps, 384 numbers) updated.
- Stage 6 now fails its check when a model predicts only one class. Before, it printed a warning and then "ALL CHECKS PASSED".
- Stage 6 now compares the networks with calling everything correct.
- Stage 7 now compares the scores with an even split.
- A typing error in the Stage 5 install cell was fixed.
- Saved outputs are unchanged, so some still show the old messages.
