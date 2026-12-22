# The audits

Commit messages cite identifiers like `ECAP-F1`. This is what they refer to.

No audit pass has been run against this project yet. Every finding here was
raised by a sweep of a class found in another project in the same workspace,
which is why the identifiers read `ECAP` and `EGRP` rather than a perspective.

**11 findings, 8 closed, 3 open**, across the 0 perspectives that produced them.

Held to the workspace queue this project is built from by
`tools/check-audit-status.mjs`, which fails if a row here says anything the
queue does not.

## `self`, swept from elsewhere (not an audit pass)

Not a perspective and not an agent. Findings raised against this project while
a class found somewhere else in the workspace was being swept across all eight,
kept here because commit messages cite them like any other.

11 findings, 8 closed.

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
| `ETAP-F1` | low | open | Controls shorter than 24 pixels at a phone width |
| `EFF-F1` | low | fixed, tick 226 | npm run capture resolves ffmpeg off PATH and asks for it only after the browser has launched |
| `EHEAD-F2` | low | fixed, tick 236 | The headline in index.html is held against the build and against nothing else |

## Borrowed method, 2026-12-22: a mutation campaign on the generator

Trail of Bits' `mutation-testing` skill was downloaded to a temporary folder, audited, read and applied without being installed. `node tools/mutate.mjs evalkit tools/build-input.mjs` makes one edit at a time to the generator, runs `npm run build:input && npm run check`, and records what nothing notices. A gate that passes tells you it ran, not that it would have failed.

**17 of 23 single edits were caught, 74%.** Of the 6 that survived, 5 cannot be killed by any test against this data and 1 was a real hole.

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
