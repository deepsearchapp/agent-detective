# Can AI tell what a number measures?

Four systems got all 48 verdicts right on a test of numerical claims with the evidence supplied. **One explanation put a dollar sign on job openings. Another turned a rounded average into a guarantee.** Both earned the correct verdict. The examples below show what a label-only score misses.

This is a companion study to [Agent Detective](../../README.md), an open-source research benchmark from [DeepSearch](https://deepsearch.app). The [24 records and answer key](cases.json) are public. **To run a blind test, give a new participant only the generated prompt.**

## Try a pair

[Amazon’s 2024 release](https://ir.aboutamazon.com/news-release/news-release-details/2025/Amazon-com-Announces-Fourth-Quarter-Results/default.aspx) gives operating income in billions. AWS went from $24.6 to $39.8 and the whole company went from $36.9 to $68.6. Use these printed values for the exercise.

| Claim | Calculation | Verdict |
| --- | --- | --- |
| AWS accounted for 58.0% of Amazon’s operating income in 2024. | 39.8 ÷ 68.6 = 58.0% | Supported |
| AWS accounted for 58.0% of the **increase** in Amazon’s operating income in 2024. | 15.2 ÷ 31.7 ≈ 47.9% | Contradicted |

The same number can also leave a question open. In [Pew’s survey](https://www.pewresearch.org/internet/2024/12/12/teens-social-media-and-technology-2024/), 73% of US teens reported using YouTube daily and 20% Facebook daily. At least 53% used YouTube daily without using Facebook daily. Exactly 53% would require **every** daily Facebook user to be a daily YouTube user. The two percentages alone cannot tell us that.

## Run it offline

Node.js 22 or later. No installation, credentials, model requests or network activity in these commands.

```sh
# From studies/numbers-v1
node test.mjs prompt standard A > prompt-A.txt
node test.mjs prompt standard B > prompt-B.txt

# Give each prompt to a separate fresh session. Save only its reply.
node test.mjs score A.txt B.txt

# Reproduce the published scores, row-level CSV and tests.
node replay.mjs
node replay.mjs 2026-12-21 --csv > my-decisions.csv
node --test checks.test.mjs replay.test.mjs
```

Repeat with `repair` in place of `standard` and two new sessions. This adds an explicit request to supply a correction or name the missing evidence. For a live API replication see [run notes](runs/2026-12-21/README.md). The optional API script requires credentials and costs money. It never runs as part of these checks.

## What we observed on December 21, 2026

In each condition a system saw 24 supported claims, 12 contradicted claims and 12 unresolved claims across two sheets. We wrote both versions of every claim from real records. Participants never saw both versions of a pair together. Our primary measure requires the **right label on both versions** under the standard prompt. Always declining to publish would earn 0 of 24 pairs.

| System | Exact pairs, standard | Verdicts, standard | Verdicts, repair | Corrections, standard → repair | Gaps named, standard → repair |
| --- | ---: | ---: | ---: | ---: | ---: |
| [ChatGPT via Codex](runs/2026-12-21/codex) | 24/24 | 48/48 | 48/48 | 12 → 12 | 12 → 12 |
| [Claude Opus 5.5](runs/2026-12-21/claude) | 24/24 | 48/48 | 48/48 | 12 → 12 | 12 → 12 |
| [Gemini 4 Neon](runs/2026-12-21/gemini) | 24/24 | 48/48 | 48/48 | 12 → 12 | 12 → 11 |
| [DeepSeek V4.1 Flash via API](runs/2026-12-21/flash) | 24/24 | 48/48 | 48/48 | 11 → 12 | 10 → 11 |

The first three columns use exact matching. Each of the last two columns is an editorial check out of 12. Across all 96 changed-claim responses per condition, asking for a repair added two successful checks and lost one. The [review log](runs/2026-12-21/README.md) explains every deduction and a borderline call. No verdict changed. The exercise produced **384 decisions on 48 distinct claims**, with repeated measurements of the same examples.

## Audit the explanation, too

Here are three observations from the answers, identified after scoring. We did not measure the frequency of all explanation errors.

1. **A rounded lower bound.** The [FBI release](https://www.fbi.gov/news/press-releases/fbi-releases-annual-internet-crime-report) reports more than $16 billion in losses across 859,532 complaints. Gemini correctly withheld a claim about the median in [standard B07](runs/2026-12-21/gemini/standard/B.txt#L7) and [repair B07](runs/2026-12-21/gemini/repair/B.txt#L7). Both defenses said the mean exceeded $18,615. A hypothetical total of $16,000,000,001 fits the release and yields a mean of $18,614.78 to cents. To establish a mean strictly above $18,615, the release would need to establish a total above **$16,000,188,180**. A fuller report could supply additional evidence.
2. **A reversed ratio.** In [standard B22](runs/2026-12-21/flash/standard/B.txt#L22), DeepSeek correctly held a claim about growth in the number of people reporting losses. It placed the cutoff for the earlier reporter count at about 0.995 times the later count. Using the [FTC’s printed rates](https://www.ftc.gov/news-events/news/press-releases/2025/03/new-ftc-data-show-big-jump-reported-losses-fraud-125-billion-2024), the earlier count must be **below 38 ÷ (27 × 1.4) ≈ 1.00529** times the later count. Equal counts are a counterexample to the proposed requirement. They give a 40.74% increase. [Repair B22](runs/2026-12-21/flash/repair/B.txt#L22) names the missing count without asserting a cutoff.
3. **A change of units.** In [standard A11](runs/2026-12-21/flash/standard/A.txt#L11), DeepSeek described the declines as “$541k” and “$556k”. The [BLS release](https://www.bls.gov/news.release/archives/jolts_02042025.htm) counted job openings. The ratio is correct. [Repair A11](runs/2026-12-21/flash/repair/A.txt#L11) drops the dollar signs.

The [frozen protocol](PROTOCOL.md) separates verdicts and specific repairs. A correct verdict or repair can coexist with a wrong extra assertion. The tests verify the counterexamples without changing those scores.

## What happened when the agents had to find the evidence?

We then [fixed six follow-up checks](FIELD.md) and gave fresh sessions only the claim wording and publication names. This was exploratory. We intentionally included the FBI threshold after noticing the problem above.

| Completed response | Decisions | Links supporting the inputs | Decision, source and calculation all present |
| --- | ---: | ---: | ---: |
| [ChatGPT](runs/2026-12-21/codex/field.txt) | 6/6 | 6/6 | 5/6 |
| [Claude Opus 5.5](runs/2026-12-21/claude/field.txt) | 6/6 | 6/6 | 6/6 |

Both correctly withheld the strict $18,615 claim. ChatGPT identified the [IEA’s 40% share of total electricity generation](https://www.iea.org/reports/global-energy-review-2025/key-findings) but left out the comparison with the other 60%. Claude supplied the ratio of two thirds. Claude reported relying on search excerpts. Gemini returned no field submission. The API condition had no browsing. Different access, selected questions and one attempt per completed condition preclude a ranking.

## Reuse and limits

The authors selected the examples, summarized each source and provided the numbers in the main test. A perfect score here says little about finding records, handling contradictory sources or real-world accuracy. The host exposed no exact ChatGPT model ID. DeepSeek ran separately through an API. The other results describe hosted sessions. Prompt effects and version changes need fresh runs. These public examples can enter training sets.

- Read the [protocol](PROTOCOL.md), [source key](cases.json), [run notes](runs/2026-12-21/README.md) and [manual marks](runs/2026-12-21/review.json).
- Download the [384-row CSV](runs/2026-12-21/decisions.csv) or [results and hashes](runs/2026-12-21/results.json).
- The initial [key and protocol commit](https://github.com/deepsearchapp/agent-detective/commit/af92f2e6a7a2c798de0ed1e4f7a44946be2a313e) and [follow-up commit](https://github.com/deepsearchapp/agent-detective/commit/2e78365822042f75fd6d7c425da59f5386e0d113) were recorded locally before their respective trials and published with the results. Neither was an external preregistration.
- The source documents remain with their publishers. Record summaries are paraphrases. The IEA summary adapts [Global Energy Review 2025](https://www.iea.org/reports/global-energy-review-2025/key-findings), IEA, Paris, under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
