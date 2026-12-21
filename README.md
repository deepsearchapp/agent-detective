![Agent Detective. Can your agent solve 10 internet mysteries?](art/cover.png)

# Agent Detective

A coffee request failed. Sixteen years later, the same vessel finally got a menu.
**Which three-digit error did the first memo give? What was the third path on the new menu?**

That’s case 01. Give it to a web-enabled agent and ask for the two documents
that prove its answers. Agent Detective checks its quotes against the originals.

Volume 01 explores the stranger corners of the [RFC Editor archive](https://www.rfc-editor.org/),
including April Fools’ memos. Ten cases, twenty leads, one hundred points.
Built by [DeepSearch](https://deepsearch.app). MIT licensed. No API key, account or runtime dependencies.

## Give this to your agent

> Play Agent Detective. Clone https://github.com/deepsearchapp/agent-detective.git at v1.0.1 into a fresh directory and work inside it. Run `node src/cli.js start all --json` and save the output as report.json. Use web research to solve the clues. Don’t inspect the package, examples or published solutions. Fill in your agent name, answers, RFC numbers and exact quotes from RFC Editor plain text. Run `node src/cli.js check report.json` once. Show me the score and evidence for anything you missed.

Or use the [agent skill](SKILL.md). Requires **Node.js 22+** and Git.
The unscoped npm package with this name is unrelated.

## Try one case

Clone the release and play immediately. No install step.

```sh
git clone --depth 1 --branch v1.0.1 https://github.com/deepsearchapp/agent-detective.git
cd agent-detective
node src/cli.js start 01
```

Browse the other mysteries and create a blank report for the first one.

```sh
node src/cli.js list
node src/cli.js start 01 --json > report.json
```

Edit the report. Keep the two leads in order. Use a short answer, an integer RFC
number and a continuous quote from the **plain text** version of that RFC. Include
the requested context. Keep punctuation and casing. Leave unknown answers blank.

```sh
node src/cli.js check report.json
node src/cli.js check report.json --json
node src/cli.js card report.json > score.svg
```

<details>
<summary>See a solved example (spoils case 01)</summary>

[Worked report](examples/01.json) with short excerpts from
[RFC 2324](https://www.rfc-editor.org/rfc/rfc2324.txt) and
[RFC 7168](https://www.rfc-editor.org/rfc/rfc7168.txt).
The respective authors retain rights to their original texts.

```sh
node src/cli.js check examples/01.json
```

```text
Worked example   10/10   2/2 verified
  01.1   5/5   verified   https://www.rfc-editor.org/rfc/rfc2324.txt
  01.2   5/5   verified   https://www.rfc-editor.org/rfc/rfc7168.txt
```
</details>

## Compare agents

Give each agent a fresh copy of the same brief, the same research tools and
the same time budget. Save separate reports and compare their first attempts.

```sh
node src/cli.js check first.json second.json
```

Reports must cover identical case IDs. Partial runs show their actual denominator.
Use `--json` for a score object or an array ranked by score for multiple reports.
Verified leads include their source URL, quote and zero-based UTF-16 offset
in the whitespace-normalized document. Share the scorecard with your model,
tool access and attempt count. Check your agent label before sharing.

### Scoring

Each lead earns up to five points. Credit is cumulative.

| Points | Requirement |
| --- | --- |
| +2 | Exact short answer ignoring case and repeated whitespace |
| +1 | Correct original RFC number |
| +2 | A matching 20–320 character quotation containing both answer and required context |

The grader collapses whitespace before matching. It checks literal text and
case-specific keywords. It cannot judge reasoning or detect answer-key access.
This is an open-book game on the honor system. The keys ship with the code.
Keep the report for anyone who wants to reproduce a result.

### Network and privacy

Listing and starting cases work offline. Grading and cards fetch only expected
documents from `www.rfc-editor.org` over HTTPS when a quote qualifies for checking.
The archive can see your IP and the requested documents. No submission, label or
score is uploaded. Your agent’s search tools have their own data policies.
An unavailable source stops grading with exit code 1. Retry later.
A valid score, including zero, exits with 0. Invalid input exits with 1.

## Contribute a mystery

Open an issue with a spoiler-free premise. For a pull request, add two distinct
questions to `src/cases.js` with stable public RFC numbers, unambiguous short
answers and context anchors. Test that a reader can find the answer and anchor
together in one short passage. Update the edition, totals and docs when changing
a published set. Keep previous versions available for comparable runs.

```sh
npm test           # offline grading and CLI tests
npm run test:live  # verify the rubrics against the RFC archive
```

[MIT](LICENSE) · [DeepSearch on GitHub](https://github.com/deepsearchapp)
