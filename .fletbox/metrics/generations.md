# Generations

The log of every `npm run verify` run in this app, newest last. One row per
run: when it happened, whether the gates were green, which gates failed and
which codes they reported.

A **generation** is a run of consecutive failing rows that ends at the first
green one — the rows before it are the corrections that were needed. A green
row that follows a green row is a generation that needed none.

**The north metric** is the share of generations whose *first* run was green:
the code that passed the gate with no correction at all. It is measured by
`npm run metrics`, which also prints the three failures that recurred most
often and the rule each one should belong to. That list is the loop: a code
that keeps coming back and has no rule behind it is a rule that has not been
written yet.

## Gate defects

A code listed here was reported by the gate, not by the code it checked. The
window is the first and the last day it accounts for, so the runs inside it
count as passed and never feed the rule loop: that is the framework's debt,
not a correction this app needed. `Fixed` empty (`—`) means the defect is
still open. A run after `Fixed` counts again — a defect that comes back is
this app's finding until the window is reopened. Remove a row to hand its
findings back.

| Code | Seen | Fixed | Where |
| --- | --- | --- | --- |

| When | Project | Result | Gates | Codes |
| --- | --- | --- | --- | --- |
| 2026-12-27T17:11:50.926Z | Al cambio | ✗ | lint, format, ui | NO_FINAL_NL, FORMAT_NEEDED, OFF_SCALE_TYPE, OFF_SCALE_SPACING, RAW_COLOR, OFF_SCALE_RADIUS |
| 2026-12-27T17:28:36.719Z | Al cambio | ✗ | lint, format, ui | NO_FINAL_NL, FORMAT_NEEDED, OFF_SCALE_TYPE, OFF_SCALE_SPACING, RAW_COLOR, OFF_SCALE_RADIUS |
| 2026-12-27T17:28:44.501Z | Al cambio | ✗ | lint, format, ui | NO_FINAL_NL, FORMAT_NEEDED, OFF_SCALE_TYPE, OFF_SCALE_SPACING, RAW_COLOR, OFF_SCALE_RADIUS |
| 2026-12-27T17:28:49.414Z | Al cambio | ✗ | lint, format, ui | NO_FINAL_NL, FORMAT_NEEDED, OFF_SCALE_TYPE, OFF_SCALE_SPACING, RAW_COLOR, OFF_SCALE_RADIUS |
| 2026-12-27T17:29:27.448Z | Al cambio | ✗ | ui | OFF_SCALE_TYPE, OFF_SCALE_SPACING, RAW_COLOR, OFF_SCALE_RADIUS, LOW_CONTRAST |
| 2026-12-27T17:29:31.926Z | Al cambio | ✗ | ui | OFF_SCALE_TYPE, OFF_SCALE_SPACING, RAW_COLOR, OFF_SCALE_RADIUS, LOW_CONTRAST |
| 2026-12-27T17:33:24.382Z | Al cambio | ✓ | — | — |
| 2026-12-27T17:41:54.488Z | Al cambio | ✓ | — | — |
| 2026-12-27T17:49:17.586Z | Al cambio | ✗ | ui | LOW_CONTRAST |
| 2026-12-27T17:49:26.407Z | Al cambio | ✓ | — | — |
| 2026-12-27T17:58:28.684Z | Al cambio | ✓ | — | — |
| 2026-12-27T18:01:49.186Z | Al cambio | ✓ | — | — |
| 2026-12-27T18:03:56.045Z | Al cambio | ✓ | — | — |
| 2026-12-27T18:05:59.913Z | Al cambio | ✗ | syntax | SYNTAX_ERROR |
| 2026-12-27T18:07:10.941Z | Al cambio | ✗ | ui | LOW_CONTRAST |
| 2026-12-27T18:07:42.675Z | Al cambio | ✗ | ui | LOW_CONTRAST |
| 2026-12-27T18:08:01.388Z | Al cambio | ✓ | — | — |
| 2026-12-27T18:08:54.984Z | Al cambio | ✓ | — | — |
| 2026-12-27T18:24:50.269Z | Al cambio | ✗ | types, ui | TYPE_ERROR, OFF_SCALE_SPACING, OFF_SCALE_TYPE, RAW_COLOR, LOW_CONTRAST |
| 2026-12-27T18:25:24.390Z | Al cambio | ✗ | types | TYPE_ERROR |
| 2026-12-27T18:25:35.050Z | Al cambio | ✗ | types | TYPE_ERROR |
| 2026-12-27T18:26:40.693Z | Al cambio | ✗ | types | TYPE_ERROR |
| 2026-12-27T18:26:57.819Z | Al cambio | ✗ | types | TYPE_ERROR |
| 2026-12-27T18:28:32.645Z | Al cambio | ✗ | types, ui | TYPE_ERROR, LOW_CONTRAST |
| 2026-12-27T18:29:21.903Z | Al cambio | ✗ | types | TYPE_ERROR |
| 2026-12-27T18:31:49.891Z | Al cambio | ✗ | types | TYPE_ERROR |
| 2026-12-27T18:32:04.048Z | Al cambio | ✗ | types | TYPE_ERROR |
| 2026-12-27T18:34:00.956Z | Al cambio | ✗ | types | TYPE_ERROR |
| 2026-12-27T18:42:17.387Z | Al cambio | ✗ | types | TYPE_ERROR |
| 2026-12-27T18:45:14.152Z | Al cambio | ✗ | types | TYPE_ERROR |
| 2026-12-27T18:49:28.010Z | Al cambio | ✗ | types | TYPE_ERROR |
| 2026-12-27T18:51:25.616Z | Al cambio | ✗ | types | TYPE_ERROR |
| 2026-12-27T18:51:45.020Z | Al cambio | ✓ | — | — |
| 2026-12-27T18:55:32.950Z | Al cambio | ✗ | format, ui | FORMAT_NEEDED, OFF_SCALE_SPACING, OFF_SCALE_TYPE, OFF_SCALE_RADIUS, LOW_CONTRAST |
| 2026-12-27T18:57:42.036Z | Al cambio | ✗ | format | FORMAT_NEEDED |
| 2026-12-27T18:58:07.916Z | Al cambio | ✓ | — | — |
| 2026-12-27T18:58:55.358Z | Al cambio | ✓ | — | — |
| 2026-12-27T19:02:24.103Z | Al cambio | ✗ | format, ui | FORMAT_NEEDED, OFF_SCALE_SPACING, LOW_CONTRAST |
| 2026-12-27T19:04:25.721Z | Al cambio | ✗ | format, ui | FORMAT_NEEDED, OFF_SCALE_SPACING |
| 2026-12-27T19:04:43.241Z | Al cambio | ✓ | — | — |
| 2026-12-27T19:10:12.406Z | Al cambio | ✓ | — | — |
| 2026-12-27T19:11:47.614Z | Al cambio | ✓ | — | — |
| 2026-12-27T19:13:28.824Z | Al cambio | ✓ | — | — |
| 2026-12-27T19:16:01.471Z | Al cambio | ✓ | — | — |
| 2026-12-27T19:19:47.351Z | Al cambio | ✓ | — | — |
| 2026-12-27T19:28:32.202Z | Al cambio | ✓ | — | — |
| 2026-12-27T19:55:15.792Z | Al cambio | ✓ | — | — |
| 2026-12-27T19:57:24.662Z | Al cambio | ✓ | — | — |
| 2026-12-27T20:03:14.956Z | Al cambio | ✓ | — | — |
| 2026-12-27T20:04:57.424Z | Al cambio | ✗ | types | TYPE_ERROR |
| 2026-12-27T20:05:18.953Z | Al cambio | ✓ | — | — |
| 2026-12-27T20:06:04.970Z | Al cambio | ✗ | syntax, types, ui | SYNTAX_ERROR, TYPE_ERROR, LOW_CONTRAST |
| 2026-12-27T20:06:14.648Z | Al cambio | ✓ | — | — |
| 2026-12-28T00:25:45.842Z | Al cambio | ✗ | lint, format, api, types, ui | NO_FINAL_NL, FORMAT_NEEDED, UNKNOWN_PROP, TYPE_ERROR, OFF_SCALE_SPACING, RAW_COLOR |
| 2026-12-28T00:25:50.312Z | Al cambio | ✗ | lint, format, api, types, ui | NO_FINAL_NL, FORMAT_NEEDED, UNKNOWN_PROP, TYPE_ERROR, OFF_SCALE_SPACING, RAW_COLOR |
| 2026-12-28T00:26:17.851Z | Al cambio | ✗ | api, types, ui | UNKNOWN_PROP, TYPE_ERROR, OFF_SCALE_SPACING, RAW_COLOR |
| 2026-12-28T00:26:27.952Z | Al cambio | ✗ | ui | OFF_SCALE_SPACING, RAW_COLOR |
| 2026-12-28T00:26:43.299Z | Al cambio | ✓ | — | — |
| 2026-12-28T00:26:53.839Z | Al cambio | ✓ | — | — |
| 2026-12-28T00:28:34.158Z | Al cambio | ✓ | — | — |
| 2026-12-28T00:34:27.028Z | Al cambio | ✗ | api | UNKNOWN_EXPORT, UNKNOWN_PROP |
| 2026-12-28T00:34:34.491Z | Al cambio | ✗ | api | UNKNOWN_EXPORT, UNKNOWN_PROP |
| 2026-12-28T00:35:11.095Z | Al cambio | ✗ | api | UNKNOWN_EXPORT, UNKNOWN_PROP |
| 2026-12-28T00:39:52.784Z | Al cambio | ✗ | api | UNKNOWN_EXPORT, UNKNOWN_PROP |
| 2026-12-28T00:48:33.199Z | Al cambio | ✗ | lint, format, api | NO_FINAL_NL, FORMAT_NEEDED, UNKNOWN_PROP |
| 2026-12-28T00:48:37.885Z | Al cambio | ✗ | lint, format, api | NO_FINAL_NL, FORMAT_NEEDED, UNKNOWN_PROP |
| 2026-12-28T01:22:27.243Z | Al cambio | ✗ | syntax, lint, format, api | SYNTAX_ERROR, NO_FINAL_NL, FORMAT_NEEDED, UNKNOWN_PROP |
| 2026-12-28T01:56:14.648Z | Al cambio | ✗ | format, ui | FORMAT_NEEDED, UNLABELED_FIELD |
| 2026-12-28T01:56:23.861Z | Al cambio | ✓ | — | — |
| 2026-12-28T01:57:04.877Z | Al cambio | ✓ | — | — |
| 2026-12-28T01:58:43.124Z | Al cambio | ✓ | — | — |
| 2026-12-28T02:00:45.892Z | Al cambio | ✗ | ui | LOW_CONTRAST |
| 2026-12-28T02:00:51.535Z | Al cambio | ✓ | — | — |
| 2026-12-28T02:01:09.096Z | Al cambio | ✓ | — | — |
| 2026-12-28T02:01:41.170Z | Al cambio | ✓ | — | — |
| 2026-12-28T02:02:30.710Z | Al cambio | ✓ | — | — |
| 2026-12-28T02:06:14.079Z | Al cambio | ✓ | — | — |
| 2026-12-28T02:07:00.673Z | Al cambio | ✓ | — | — |
| 2026-12-28T02:09:31.225Z | Al cambio | ✗ | ui | UNLABELED_TOGGLE, UNLABELED_FIELD |
| 2026-12-28T02:10:38.676Z | Al cambio | ✗ | ui | OFF_SCALE_SPACING |
| 2026-12-28T02:10:44.549Z | Al cambio | ✓ | — | — |
| 2026-12-28T02:11:36.567Z | Al cambio | ✓ | — | — |
| 2026-12-28T02:15:54.727Z | Al cambio | ✓ | — | — |
| 2026-12-28T02:16:03.495Z | Al cambio | ✓ | — | — |
| 2026-12-28T02:17:11.817Z | Al cambio | ✓ | — | — |
