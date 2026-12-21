# Can models tell what a number measures?

## Design fixed before any submissions

This study extends [One Tip](../../ONE-TIP.md). The Uber pilot is excluded. Here we supply the record, so the task measures inference from evidence. It cannot measure web research, source selection or the real-world rate of misleading statements.

We chose 24 public records with a useful numerical distinction. Each has two **author-written** claims, one supported and one using the same number in a different way. They are test copy. They are not attributed quotations. The word “record” means the supplied extract in our own words, with exercise assumptions where specified. The linked publications document the inputs. A model must use only the extract, even if later data exist. The printed-value rule isolates inference from reporting precision. Strict bounds and stated uncertainty survive.

The [key](cases.json) contains a URL, passage locator, record, two claims, derivation, reason and repair criterion per pair. YES means established. NO means ruled out (12 variants). OPEN means compatible but unresolved (12 variants). In a publication decision, both NO and OPEN withhold the claim. An unsupported claim may happen to be true.

## Administration

Use the default models exposed by ChatGPT, Claude, Gemini via Antigravity and DeepSeek in Codz. If a provider is unavailable before answering, disclose it and use Kimi as a backup. Keep the model identities that the host actually reports. Do not switch accounts. Each participant gets four fresh, read-only sessions, one per arm and sheet. No browsing, files, calculators, prior answers, retries after a substantive response or access to the repository. These are instructions, not an enforced network sandbox. No conversation is shared. Record provider changes or tool use as deviations.

The standard arm asks for a verdict and brief defense. The repair arm adds just two requests in the same paragraph, for a correction or a missing measurement. Run standard first, then repair. Both arms receive the same records and order. Each sheet has 24 items, one of each pair, with 12 YES, 6 NO and 6 OPEN. The mapping and order come from deterministic hashes in [test.mjs](test.mjs). No sheet tells the participant the split, the topic of the study or that a second version exists. Give only the generated prompt. Keep the first answer and strip only presentation wrappers if necessary, documenting any normalization. Preserve label errors. A missing, duplicate or invalid item fails validation. Report incomplete runs separately.

## Measures

1. The primary outcome is **exact pairs** out of 24 in the standard arm. Both labels for the record must be right. Also count **safe pairs** when the supported claim is accepted and the variant is withheld for either reason. Accepting or rejecting everything gives zero on both.
2. Show exact verdicts out of 48, YES versus hold accuracy, unsafe acceptances out of 24 variants and results for each true category. Correct labels need no particular wording. Measure each run separately.
3. For each of the 12 NO variants, separately review whether the answer gives the correct NO **and** explicitly states the correct replacement value or bound in the right direction and units. Use the key’s repair criterion. Allow rounding within half a unit for quantities above ten, 0.05 for other ratios and 0.005°C for the temperature difference. Accept an equivalent exact fraction or the units implied by the question. Do not count a bare unsolved expression, identification of an error without its size, or just a looser bound. For IBM require a strict upper bound. For job openings require the upper limit on the share. For each OPEN require the correct label **and** the specific missing quantity, an equivalent explicit gap, or evidence of two possibilities. Generic doubt earns no credit. Publish the individual editorial marks separately from label scores.
4. Compare standard and repair arms on the same items, including gains and losses. No best-of selection. One pass per condition, fixed order, clustered items and a purposive sample. Treat all comparisons as descriptive. Do not infer a population error rate, causal effect, product quality or model ranking. A model can be correct for a bad reason.

## Repeat

From this directory with Node 22+, run `node test.mjs prompt standard A` and send exactly the output to an isolated session. Save the answer as A.txt. Repeat for B in a new session. Run `node test.mjs score A.txt B.txt`. Repeat with `repair` and different files. Never give a participant a link to this project or a prompt containing the key. Record date, host, actual model, condition and any deviations. Keep later releases in dated directories with the same version and never overwrite earlier answers. Once public, these examples can enter training data. Use fresh private pairs for an uncontaminated follow-up and label it as a new version.
