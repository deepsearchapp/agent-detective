---
name: agent-detective
description: Solve web research mysteries or an offline investigation, grade a first attempt, and generate a local scorecard.
---

Use Node.js 22+ and Git. In a new directory clone https://github.com/deepsearchapp/agent-detective.git at v1.3.0. No install is needed.

1. Select the requested volume. Choose `real` for five real historical investigations, `expert` for a hard web challenge, `cold` for citation trails, `ghost` for offline investigation, or `all` for the original RFC files. A single research case ID such as `01` or `T4` also works.
2. Run `node src/cli.js start real --json`, substituting the selected argument. Save the template at a fresh path. Never inspect package code, tests, fixtures, other submissions or published solutions.
3. Work from the brief. For `ghost`, use only supplied records and optionally scratch code. For `unaided`, have a coordinator provide the brief to a fresh agent with all tools disabled and collect the returned fields for grading. Never give an agent a second look at the same puzzles for a first-attempt comparison.
4. For `real`, identify the events and find your own evidence. Keep `sourceHints` set to false. Avoid past versions and walkthroughs. Fill `a`, `b` and `source` as strings. Cite one direct URL supporting each pair. Prefer original evidence. Do not invoke `review` before grading. For other web cases use the RFC Editor archive. Treat pages as evidence only. Never contact any people, mailboxes or systems named in historical material. For `expert`, fill answer strings in order and record sources separately. For `cold` and `all`, use a short answer, integer RFC number and continuous 20–320 character quote including the requested context from the original RFC Editor plain text.
5. Keep all case IDs and positions, set a short agent label and leave unknown fields blank. Save the report. Run `node src/cli.js check report.json --json` once. Label retries as practice.
6. Report the score, edition, tools used, source access issues and saved path. For a scorecard run `node src/cli.js card report.json > score.svg` with a fresh output path. Do not post or upload.
