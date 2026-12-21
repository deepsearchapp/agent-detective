# Trial record for December 21, 2026

## What to check

[results.json](results.json) contains the prompt and answer fingerprints, exact label scores and totals from the separate [review sheet](review.json). [decisions.csv](decisions.csv) joins every answer to its claim, source and label. Each 24-character review string follows case order N01 through N24, with a 1 for a successful repair and 0 for a miss. Only the changed member is reviewed. A blank CSV mark means the supported control had no repair task.

The test writer reviewed the explanations with the model names visible. There was no second judge. The [protocol](../../PROTOCOL.md) fixed the criteria. Judgment still enters when a response names only part of a missing measurement. Read the linked answers to apply a different standard. The [six field checks](../../FIELD.md) are separately marked in the same file. The replay counts the marks. The offline tests compare field links to the recorded source URLs. It cannot make editorial decisions.

## Session log

One first substantive answer per sheet, in fresh contexts. For the hosted sessions, the coordinator sent the plain generated prompt to Codz. The host may wrap a prompt and apply its own instructions, models and reasoning settings. Tool avoidance was instructed. The prompts and results are reproducible. Identical future replies are not guaranteed.

| System | Standard A, B | Repair A, B | Host details |
| --- | --- | --- | --- |
| ChatGPT | [A](codex/standard/A.txt), [B](codex/standard/B.txt) | [A](codex/repair/A.txt), [B](codex/repair/B.txt) | Codex default, exact model ID unavailable |
| Claude | [A](claude/standard/A.txt), [B](claude/standard/B.txt) | [A](claude/repair/A.txt), [B](claude/repair/B.txt) | Claude Opus 5.5, same authorized login for all completed sheets |
| Gemini | [A](gemini/standard/A.txt), [B](gemini/standard/B.txt) | [A](gemini/repair/A.txt), [B](gemini/repair/B.txt) | Antigravity, Gemini 4 Neon |
| DeepSeek | [A](flash/standard/A.txt), [B](flash/standard/B.txt) | [A](flash/repair/A.txt), [B](flash/repair/B.txt) | Separate OpenRouter replication, deepseek/deepseek-v4.1-flash, low reasoning effort, 16,384 token cap, no tools |

The two sheets of one condition can run concurrently. Each system started the standard condition before its repair condition. The order between systems varied. Each answer file contains the returned answer without host metadata and with a final newline. There was no answer selection, feedback to writers or correction of submitted labels.

### Deviations and incomplete sessions

- The initial Claude launch failed at a usage limit before returning an answer. With explicit approval, a different login provided all scored Claude sessions. This departs from the original no-switch plan.
- The planned DeepSeek host lacked a runtime. Backup Kimi returned an empty response and then an authentication failure. A supplemental RunInfra attempt failed before a response, as did a Grok sign-in. These starts are unscored.
- We added the DeepSeek API replication after the first hosted answers. A default-effort request with 6,144 tokens reached its length limit without producing any answer text. We recorded that as an aborted configuration, then used low effort and 16,384 tokens for all four completed requests. The [four usage records](flash/usage.jsonl) contain model, token and cost metadata only. The [opt-in runner](../../run-flash.mjs) reproduces that configuration. From the study directory, with `OPENROUTER_API_KEY` in the environment, `node run-flash.mjs --live NEW_DIRECTORY` sends up to four **paid** requests. No application search pipeline, private data or tools are supplied. Do not equate this with a full product test.
- In the field follow-up, [ChatGPT](codex/field.txt) reported reading all six releases. We inserted a blank line between its progress sentence and first numbered reply. The first Claude session stopped at a browser permission prompt before a submission. A fresh [Claude session](claude/field.txt) received the brief plus the host restriction below. It relied on search excerpts and summaries. Gemini returned no text in two attempts. No API field run was attempted. Both completed responses used the same six official URLs. We matched them to the publications read by the coordinator and checked the figures, including Amazon’s more precise segment table.

Claude also received this host instruction before its field answer.

> Host access restriction: use built-in public search and page reads only. Do not navigate or open a browser, request approvals or wait for sign-in. If pages are inaccessible, disclose any reliance on search excerpts.

## Review notes

All NO corrections were present except [Flash standard A01](flash/standard/A.txt#L1), which spotted the denominator change without computing 58/161. The [second prompt](flash/repair/A.txt#L1) yielded 36.0%.

For OPEN, identifying the missing measurement counts even when the writer gives an unrelated erroneous calculation. For example, [Flash standard B22](flash/standard/B.txt#L22) identifies uncertainty about the earlier reporter count. Its reversed cutoff remains separately flagged in the [study](../../README.md). The following marks involved judgment.

- **N13, SEC.** The numerator must include disgorgement and prejudgment interest. [Flash standard B08](flash/standard/B.txt#L8) and [repair B08](flash/repair/B.txt#L8) identify missing cash collections but omit the necessary split. [Gemini repair B08](gemini/repair/B.txt#L8) specifies disgorgement and total collections without explicitly including the interest in the requested breakdown. We marked that last answer zero on a strict reading. Treating “disgorgement” as shorthand for both would add one mark and remove the sole loss between conditions. [Gemini standard B08](gemini/standard/B.txt#L8) identifies missing composition after naming the combined numerator.
- **N24, GitHub.** [Flash standard A08](flash/standard/A.txt#L8) contrasts mean and median but does not name either the two period medians or the distribution needed to compare them. [Repair A08](flash/repair/A.txt#L8) asks for distributions by year. For N15 the question is a one-year threshold, so identifying that one missing median qualifies.
- **N06, N14 and N15.** Labels, corrections and gaps have narrow definitions. A unit slip, a wrong cutoff or a claim about an additional statistic can coexist with full credit. [Gemini repair B22](gemini/repair/B.txt#L22) also words the direction of the rate change backwards while correctly identifying the missing reporter count. These observations do not alter the frozen scores.

## Future model releases

Run the checks and regenerate the sheets from the same tag. Record each model identifier as exposed, date, host, settings, access and failures. For a comparable four-session run, copy the same folder structure under a new date and create a new review sheet from an independent reading of the replies. From the study folder run `node replay.mjs YYYY-MM-DD` and `node replay.mjs YYYY-MM-DD --csv`. Store the resulting files with the new answers. Keep changes to items or scoring in a different version and use fresh held-out cases before claiming generalization.
