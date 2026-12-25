# The audits

Commit messages cite identifiers like `ECAP-F1`. This is what they refer to.

No perspective pass has been run against this project: none of the lenses the
audit lists in this workspace are named after, which is why the identifiers read
`ECAP` and `EGRP` rather than a perspective. The findings here were produced by
three other things: a class swept from another project, a method borrowed from
outside, and the auditor reading a change before it shipped.

**22 findings, 21 closed, 1 open**, across one sweep, one borrowed method campaign
against two targets and two auditor passes.

Held to the workspace queue this project is built from by
`tools/check-audit-status.mjs`, which fails if a row here says anything the
queue does not.

## `self`, swept from elsewhere (not an audit pass)

Not a perspective and not an agent. Findings raised against this project while
a class found somewhere else in the workspace was being swept across all eight,
kept here because commit messages cite them like any other.

13 findings, 12 closed.

| id | severity | status | finding |
|---|---|---|---|
| `ECAP-F1` | medium | fixed, tick 226 | capture.mjs hands the committed GIF to ffmpeg and closes its browser outside a finally |
| `EGRP-F1` | medium | fixed, tick 182 | serve.mjs kills a process group the spawn never creates, so cleanup off Windows leaves the server running |
| `EHEAD-F1` | medium | fixed, tick 224 | The h1 ships empty and is written by script, so a slow or blocked load has no headline at all |
| `EPOS-F1` | medium | fixed, tick 146 | The headline metric is rows[0] in the page and in all four gates, so a reorder moves both together |
| `EVLIC-F1` | medium | fixed, tick 118 | The README claims MIT and the repository carries no LICENSE file and no gate holding the claim |
| `EGIF-F1` | low | open | The loop runs ten seconds, which is the whole of a recruiter’s attention |
| `EPRE-F1` | low | fixed, tick 165 | npm run verify started a server and handed the same missing browser to every gate in turn |
| `ESIZE-F1` | low | fixed, tick 227 | The README states a file size that nothing measures, correct today at 10 KB |
| `ETAP-F1` | low | fixed, tick 256 | Controls shorter than 24 pixels at a phone width |
| `ESRC-F1` | medium | fixed, tick 269 | The live page has no link to the repository it is about. Measured on all sixteen live pages at tick 258, after the auditor corrected an eleven that was the number of published audit lists rather than of live pages: five have no link to the repository, and four of those five carry no anchor at all. agentscope, chunkline, evalkit and watch-it-think have none; tokenlab has one anchor and it is not to GitHub. A visitor who arrives from a card or a search result cannot reach the code the page is an argument about. Fixed tick 269: the link is written into index.html rather than by the script, because the script sets the footer's textContent and a reader without JavaScript needs it most. Measured at 1280, 390 and 360, the same at all three: the anchor is 242.89 by 17 inline and 242.89 by 26.59 with 0.3rem of vertical padding, which is what carries it over the 24 by 24 of WCAG 2.5.8 AA. Inline and not inline-block, which is semcache's BH3-A2: with the rule stripped inside the page every line of the footer sits exactly where it sits with it, 0 of 5, 6 and 7 moved, and the footer is the same height either way. The footer's text is now inside a `<p>` so the link can be its sibling, and that paragraph's default margin is zeroed: the auditor measured it moving every line of that text down by 12 pixels, 34 from the footer top to 46, and held the push until it was put back. Held by `tools/check-repo-link.mjs` from tick 269. It reads the page's markup with comments, `script`, `noscript` and `template` taken out, and and walks the tags from there, so it asks where an anchor sits rather than whether a string is present. It refuses one inside `script`, `noscript` or `template`, inside an element carrying `hidden`, or inside an element whose `data-` hook that project's own source overwrites with `textContent`, `innerHTML` or `replaceChildren`. Nine breaks fail it: the anchor deleted, commented out, emptied of text, reduced to `&nbsp;`, moved into the paragraph the script rewrites, moved into a different one the same script rewrites, left only in `noscript`, left only inside a `script` string, and nested two deep inside `hidden`. Five pages that are fine pass it: `aria-hidden="false"` on the paragraph, `data-footer-note` on the footer, a `title` with the word hidden in it, an icon link with no text before a good one, and the link inside a `data-` element no script writes to. The first version of the gate got the last five wrong, because matching text answers a question about structure badly. What it reads is markup and not a built page in a browser, so a link hidden by CSS, or removed by a script that does not use a `data-` hook, is outside what it can see. |
| `EVERD-F1` | **medium** | fixed, tick 270 | The verdict sentence is recorded as the empty string, so `check:capture` compares nothing. `src/main.ts` puts the same `data-verdict` attribute on the paragraph and on the scale, and the scale comes first in the document, so `querySelector('[data-verdict]')` returns the paragraph before the script runs and the scale after it. The `dataset.verdict` reads are still right; the `textContent` read in `tools/capture-state.mjs` is not, and `looked.words.verdict` has been `""` in `docs/capture.json`. The only empty field in any of the sixteen capture records in this workspace. Open because the halves cannot ship apart: the selector fix turns `check:capture` red until the record is remade, and a recording needs the memory floor. Fixed tick 270. The paragraph now carries `data-verdict-sentence`, which nothing else on the page has, and the five readers ask for that instead of for `[data-verdict]`: the recorder in `tools/capture-state.mjs` and the four waits in `capture.mjs`, `check-capture.mjs`, `check-page.mjs` and `check-targets.mjs`. The attribute the scale shares stays where it is, because the CSS selects on it. The record now holds "refused: this sample cannot tell" where it held the empty string, and the workspace gate `tools/check-recorded.mjs`, which was red on this one value by design, reads 301 values across 16 capture records with none of them empty. The two halves shipped together, as the finding said they had to: the selector change alone would have turned `check:capture` red against the old record. |
| `EFF-F1` | low | fixed, tick 226 | npm run capture resolves ffmpeg off PATH and asks for it only after the browser has launched |
| `EHEAD-F2` | low | fixed, tick 236 | The headline in index.html is held against the build and against nothing else |

## Borrowed method, 2026-12-22: a mutation campaign on the generator

Trail of Bits' `mutation-testing` skill was downloaded to a temporary folder, audited, read and applied without being installed. `node tools/mutate.mjs evalkit tools/build-input.mjs` makes one edit at a time to the generator, runs `npm run build:input && npm run check`, and records what nothing notices. A gate that passes tells you it ran, not that it would have failed.

**17 of 23 single edits were caught, 74%.** Of the 6 that survived, 5 cannot be killed by any test against this data and 1 was a real hole.

2 findings, 2 closed.

| id | severity | status | what |
|---|---|---|---|
| `EKMUT-F1` | **medium** | fixed, tick 246 | `built: new Date().toISOString().slice(0, 10)` could become `slice(0, 11)` or `slice(1, 10)` and every gate stayed green. The page prints that value in its footer, so a malformed date shipped into a sentence a reader is asked to trust, and nothing in the repository could read it. `check:power` now holds both dates to being dates. |
| `EKMUT-F2` | **medium** | fixed, tick 246 | Finding `EKMUT-F1` surfaced something worse than the hole. The footer said the data file was "frozen on `${ev.built}`", and `built` is the day `build:input` last ran. The data's own date is `source.measuredAt`, 2026-09-21; `built` was 2026-10-04. Regenerating in a year would have had the page date a September 2026 measurement to next autumn, in the same sentence as the hash that proves it had not changed. The footer names both dates now and `check:power` fails if the arithmetic claims to predate its input. |

### The five survivors that are not gaps

Each went through the borrowed skill's five checks: types, reachability, downstream use, whether any input distinguishes the two versions, and an attempt to write that input. Recording them matters as much as the finding, because counting them as gaps inflates the number and sends the next hour somewhere useless.

| the edit | why no test can kill it |
|---|---|
| `/ 100` to `/ 101` in the McNemar discordant count | The four committed deltas are 0.05, 0, 0.11 and 0.15 percentage points. Rounded against this sample both divisors give the same count, 0, 0, 0 and 1. A row with a larger delta would distinguish them, and this data has none. |
| `delta !== 0` to `delta !== 1` | No row has a delta of exactly 1, so the filtered set is identical. Killable only by a dataset that has one. |
| `rows[0]` to `rows[1]` in the headline fallback | The fallback is unreachable: `find` locates "intent accuracy" and the gate fails loudly if no row carries the headline label. Dead path, trivially equivalent. |
| `JSON.stringify(out, null, 2)` to `3` | Indentation of the generated file. Same data, different whitespace. |
| the second half of the date mutants | Killed by `EKMUT-F1`'s fix; listed for the count only. |

### What the campaign cost me before it worked

Three runs of this tool were wrong before one was right, which is worth more than the result.

The first mutated the generator while running `npm run check`, which never executes the generator. All 23 edits survived and 0% looked like a catastrophic gate failure. It was reachability, the second of the five checks, and it was the campaign being wrong rather than the gates: a tool that does not run the code it mutates measures nothing.

The second ran the generator and put back the one file it knew about, leaving `data/meta.json` modified, because the generator appends a run record to it. The gates still passed, so the tool's own "are the gates still green" check said nothing. Green after a campaign does not mean the tree is as it was.

The third snapshotted the files after the baseline run rather than before it, so the snapshot was already of a file the baseline had stamped with today's date, and putting it back preserved a diff the campaign itself had caused. Before anything runs is the only honest moment to record what a file looked like.

## The same campaign against the library, 2026-12-22

`src/lib/power.mjs` is the statistics, imported by the generator and by `check:power` both. 93 single edits, **87 caught, 94%**, and the six survivors cannot be killed by any test against this data.

1 finding, 1 closed.

| id | severity | status | what |
|---|---|---|---|
| `EKMUT-F3` | **medium** | fixed, tick 246 | `check:power` compared values with `JSON.stringify(a) !== JSON.stringify(b)`, and `JSON.stringify(Infinity)` is the string `null`. So did `NaN`, `-Infinity` and `undefined`: every one compared equal to a committed `null` and the gate called it agreement. Reachable, not theoretical: changing `if (d === 0) return null` to `d === 1` in `nNeeded` leaves the division by zero in place for "tag accuracy", whose delta is exactly 0 and whose committed `nNeeded` is null. The answer is Infinity and the gate read Infinity and null as the same number. It was the one edit of the first 40 that survived, and it survived in the gate rather than in the library. A calculation that blew up now looks different from one that declined to answer, because the page prints one of them to a reader. |

### The six survivors, each checked rather than assumed

| the edit | why no test can kill it on this data |
|---|---|
| `pd <= diff * diff` to `<` at line 81 | Differs only when the two are exactly equal in floating point. Nothing in this data reaches that boundary. |
| `t >= netRows && t <= n` to `\|\|` at line 93 | The candidates are `[netRows, 50, 100, 200, 500, 1000]` and `n` is 10,578, so `t <= n` is true for every candidate and no candidate is below `netRows`. The filter removes nothing under either operator. |
| `t <= n` to `t < n` at line 93 | No candidate equals 10,578. |
| `toFixed(4)` to `toFixed(5)` at line 136 | The four deltas carry two decimals. Rounding to the fourth or fifth place is the same number. |
| `exactDelta >= exactMde * (1 - 1e-12)` to `>` at line 195 | The tolerance is there precisely so the comparison never turns on exact equality. |
| `1e-12` to `1e-13` at line 195 | Both tolerances are far below anything this data can distinguish. |

### A correction to how the campaign was run

The first run against this library regenerated the committed file before checking it, `npm run build:input && npm run check`, which is the right command for mutating a generator and the wrong one for mutating a library. The gate's oracle is the committed `evaluation.json`: overwrite it with the mutated library's own output and the gate compares a mutant against itself. That run reported 81% and 18 survivors, 12 of which were artefacts of the configuration rather than of the gates. Run against the committed file, the same 93 edits give 94% and 6.

So the rule, which is not in the borrowed skill because the skill assumes a test suite rather than a committed answer: regenerate when the mutated code is the generator, and never when the mutated code is what the gate itself imports.

## Auditor, 2026-12-24: a fix that closed the top level of a class

2 findings, 2 closed.

| id | severity | status | what |
|---|---|---|---|
| `EKMUT-F4` | low | fixed, tick 247 | `EKMUT-F3` was `JSON.stringify` turning Infinity, NaN and undefined into `null`, so each compared equal to a committed null. The fix handled a value that was itself a number and left the objects alone, and every comparison of a nested object still went through `JSON.stringify`. The auditor's break: a `z` of NaN inside `rows[i].mcnemar`, against a committed null, passes the whole gate. `show` now recurses, and the old one calls those two equal where the new one does not. A fix that closes the top level of a class and leaves the nested one is the same bug with fewer ways in. |
| `EKMUT-F5` | low | fixed, tick 247 | The date gate asked `Date.parse`, which takes a day that does not exist and rolls it forward: `2026-02-30` comes back as 2026-03-02 and `2026-04-31` as 2026-05-01, and both passed. The date has to come back as itself now. Proven by committing 2026-02-30. |

## Auditor rounds 2 to 6, 2026-12-25: the gate read the box, then hit tested it, the
header said no pass had been run, and every count was wrong

4 findings, 4 closed.

| id | severity | status | finding |
|---|---|---|---|
| `EPRESS-F1` | **medium** | fixed, tick 257 | The tap target gate read `getBoundingClientRect().height` and called that the target, which is the mistake this workspace spent 24 December on in `tokenlab`. The auditor proved it on builds from my own tree: `pointer-events: none` leaves the box at 24 and a press at 0, and something drawn over the control leaves the box at 24 and a press at about 20. Both passed. The gate presses now, binary searching `elementFromPoint` for the y where the answer stops being the control, and the box still has to be 24 because hit testing snaps to device pixels and a 24 pixel box measures 24.98 of press. |
| `EPRESS-F2` | low | fixed, tick 259 | The gate hit tested the control and called that a press. `elementFromPoint` answers with what a press would reach, which is not what a press does: with `preventDefault` on `pointerdown` and `mousedown` injected into the built page the hit test is unchanged at 24.98 and the control does not move, and the gate stayed green at all three widths. The range inputs now take a real click at each edge of the box and the value has to move both times; the same injection fails at all three widths. Links take no real press, because a press on a link navigates and a gate that leaves the page cannot go on measuring it. |
| `EHDR-F1` | low | fixed, tick 260 | The audit list opened by saying no audit pass had been run against this project, above the sections recording the borrowed method campaign and the auditor's own pass. It also counted them 'across the 0 perspectives that produced them', which is true under this workspace's taxonomy, where a perspective is a named lens and this project has had none, and reads as nonsense next to a double figure count. The header now says what produced the findings, and counts those. Found by the auditor here and on `gatewaylab`, then swept to `promptcost` and `retrievalbench`: four audit lists carried the sentence and no other one does. |
| `ECNT-F1` | low | fixed, tick 262 | The header said 18 findings, 14 closed, 4 open and the rows under it were 21, 18 closed and 3 open, and the section counts were out as well. Every count here was prose nobody read: `check-audit-status` matched each row to the queue and never looked at the sentence above them. Found by the auditor across six published lists at once, none of which agreed with itself. The gate computes every count from the rows it stands over now, and fails on a header off by one, a section count off by one, and a row moved between sections. |
