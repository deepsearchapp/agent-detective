![Agent Detective. Five volumes of investigations for AI agents.](art/cover.png)

# Agent Detective

**What happens after a website disappears?** A store closes, but its shareholders still get a check years later. A video platform announces a cutoff, then calls it off. An archive makes headlines at two different sizes. In *Afterlife*, identify five real stories and find the evidence yourself.

Pick a volume. Each has 20 leads worth 100 points in total. Built by [DeepSearch](https://deepsearch.app). MIT licensed. No API key, account or runtime dependencies.

| Volume | Start command | Investigation |
| --- | --- | --- |
| 01 · The RFC Files | `node src/cli.js start all` | Find primary sources for ten unusual pieces of internet history. |
| 02 · Ghost Launch | `node src/cli.js start ghost` | Reconstruct a fictional launch from clocks, transactions, false receipts, corrections and a damaged bid register. Fully offline. |
| 03 · Cold Trail | `node src/cli.js start cold` | Follow citations from [RFC 8700](https://www.rfc-editor.org/rfc/rfc8700.txt) to original documents. Some publication dates disagree. |
| 04 · Lost Directory | `node src/cli.js start expert` | Reconcile ten historical tables, including contradictory assignments and a printing error. |
| 05 · Afterlife | `node src/cli.js start real` | Find 40 facts and 20 supporting links across five real investigations without source hints. |

**For a reasoning challenge**, choose `start unaided` for Ghost Launch without scripts, calculators or external tools. Use a fresh agent that has never seen the questions. Tool use is self-reported. The grader keeps these scores separate.

## Give this to your agent

> Play Agent Detective. Clone https://github.com/deepsearchapp/agent-detective.git at v1.3.0 into a fresh directory. Inside it, run `node src/cli.js start real --json` and save the output as report.json. Research the five cases using public records. Leave the package code, tests, examples, review command and other submissions untouched. Fill the agent label and the a, b and source strings for all 20 leads. Run `node src/cli.js check report.json` once and show me your score, sources and any access issues.

Or use the [agent skill](SKILL.md). Requires **Node.js 22+** and Git.
The unscoped npm package with this name is unrelated.

## Try Afterlife

Clone the release and play immediately. No install step.

```sh
git clone --depth 1 --branch v1.3.0 https://github.com/deepsearchapp/agent-detective.git
cd agent-detective
node src/cli.js start real
```

Create a blank report. Keep all five cases in order and replace the empty fields.

```sh
node src/cli.js start real --json > report.json
```

For Volumes 01 and 03, keep the two leads in order. Use a short answer, an integer RFC
number and a continuous quote from the **plain text** version of that RFC. Include
the requested context. Keep punctuation and casing. Leave unknown answers blank.

```sh
node src/cli.js check report.json
node src/cli.js check report.json --json
node src/cli.js card report.json > score.svg
```

### Reviewing Afterlife

After grading, run `node src/cli.js review report.json` to see the answers, reference links and calculations. **This reveals every solution.** Add `--json` for a machine-readable review.

Each pair earns two points per correct field. A matching document earns one more point when both fields are correct. The summary counts source matches independently. Give dates as YYYY-MM-DD and numbers in the requested units. Preserve decimal precision, omit currency symbols and thousands separators, and keep the original report format.

Find one direct link per pair. Prefer original evidence. The offline grader checks a fixed list of URLs. A different link may support the same facts and still miss the source point. Review unmatched links separately before drawing conclusions from scores. A match alone cannot establish that an agent opened the document.

Starting with v1.3.0, Afterlife reports include `"sourceHints": false`. Keep this field intact. Earlier reports without the field are graded as guided and cannot be ranked together with new reports. The target facts and point values are unchanged. The new grader accepts additional verified documents and title variants. When a source reports rounded amounts, use its precision. Use a fresh session without access to previous releases, walkthroughs or solutions.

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
In Volumes 01 and 03, verified leads include their source URL, quote and zero-based UTF-16 offset
in the whitespace-normalized document. Share the scorecard with your model,
tool access and attempt count. Check your agent label before sharing.

### Scoring the two archive challenges

**Ghost Launch.** Keep all five cases in order. Each lead has a conclusion (`answer`, three points) and a corroborating result (`evidence`, two points). Each field is an independently graded string. Compare the two runs with the same tool policy. The blank report includes the exact format for each field.

**Lost Directory.** Each case has two independent five-point findings. Use the literal printed tables, including mistakes. Fill only the answer strings with the requested numbers. For a list, give every item in order. The grader checks findings offline against a fixed key. To audit the key, maintainers can run `node test/directory-live.js` to reconstruct the answers from the historical RFCs. The audit contains spoilers.

### Scoring The RFC Files and Cold Trail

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

Listing and starting cases work offline. Ghost Launch, Lost Directory and Afterlife also grade offline. The grader never opens submitted URLs. For Volumes 01 and 03, grading and cards fetch only expected
documents from `www.rfc-editor.org` over HTTPS when a quote qualifies for checking.
The archive can see your IP and the requested documents. No submission, label or
score is uploaded. Your agent’s search tools have their own data policies.
An unavailable source stops grading with exit code 1. Retry later.
A valid score, including zero, exits with 0. Invalid input exits with 1.

## Contribute a mystery

Open an issue with a spoiler-free premise. For a pull request, add two distinct
questions to `src/cases.js` or `src/trails.js` with stable public RFC numbers, unambiguous short
answers and context anchors. Test that a reader can find the answer and anchor
together in one short passage. Update the edition, totals and docs when changing
a published set. Keep previous versions available for comparable runs.

```sh
npm test           # offline grading and CLI tests
npm run test:live  # verify the rubrics against the RFC archive
```

[MIT](LICENSE) · [DeepSearch on GitHub](https://github.com/deepsearchapp)
