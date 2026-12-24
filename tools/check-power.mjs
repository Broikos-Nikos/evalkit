/**
 * Every figure recomputes from the committed evaluation.
 *
 *   npm run check:power
 *
 * `check:refusal` tests the behaviour and `check:input` tests the provenance.
 * This tests the arithmetic: read the frozen file, run the same functions again,
 * and require the committed JSON to match in every field.
 *
 * A generated file that nobody regenerates is a cache, and a cache nobody
 * invalidates is a lie with a timestamp on it.
 */

import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { halfWidth, minimumDetectable, nNeeded, nNeededPaired, mcnemarRange, judge } from '../src/lib/power.mjs'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const ev = JSON.parse(readFileSync(resolve(root, 'src/generated/evaluation.json'), 'utf8'))
const meta = JSON.parse(readFileSync(resolve(root, 'data/meta.json'), 'utf8'))
const q = meta.quantisation
const n = q.heldOutSentences

let failed = 0
const fail = (what, detail) => {
  failed++
  console.error(`FAIL  ${what}`)
  if (detail) console.error(`      ${detail}`)
}

const METRICS = [
  ['intent accuracy', q.fp32.intentAccuracy, q.int8.intentAccuracy],
  ['tag accuracy', q.fp32.tagAccuracy, q.int8.tagAccuracy],
  ['exact match', q.fp32.exactMatch, q.int8.exactMatch],
  ['intent accuracy, allowed to decline', q.fp32.withAbstain.intentAccuracy, q.int8.withAbstain.intentAccuracy],
]

if (ev.source.heldOutSentences !== n) {
  fail(`the committed sample size is ${ev.source.heldOutSentences} and the input says ${n}`)
}

const drift = []
/*
 * How a value is written down for comparison.
 *
 * `JSON.stringify` alone was the comparison here, and `JSON.stringify(Infinity)`
 * is the string "null". So did `NaN`, `-Infinity` and `undefined`: every one of
 * them compared equal to a committed `null` and this gate called it agreement.
 *
 * That is not hypothetical. A mutation campaign on 2026-12-22 changed
 * `if (d === 0) return null` to `d === 1` in `nNeeded`, which is reachable:
 * "tag accuracy" has a delta of exactly 0 and a committed `nNeeded` of null.
 * Without the guard the division is by zero, the answer is Infinity, and this
 * gate read Infinity and null as the same number. It was the one edit of 40 to
 * the library that survived, and it survived here rather than there.
 *
 * A calculation that blows up has to look different from a calculation that
 * declined to answer, because the page prints one of them to a reader.
 */
const show = (v) => {
  /*
   * At every depth, not only the top one. `EKMUT-F3` was `JSON.stringify`
   * turning Infinity, NaN and undefined into `null`, so each of them compared
   * equal to a committed null; the fix handled a value that was itself a
   * number and left the objects alone. The auditor's break on 2026-12-24: a `z`
   * of NaN inside `rows[i].mcnemar`, against a committed null, passes the whole
   * gate, because that comparison stringifies the object. A fix that closes the
   * top level of a class and leaves the nested one is the same bug with fewer
   * ways in.
   */
  if (typeof v === 'number' && !Number.isFinite(v)) return `the number ${String(v)}`
  if (v === undefined) return 'nothing at all'
  if (Array.isArray(v)) return `[${v.map(show).join(',')}]`
  if (v !== null && typeof v === 'object') {
    return `{${Object.keys(v).sort().map((k) => `${JSON.stringify(k)}:${show(v[k])}`).join(',')}}`
  }
  return JSON.stringify(v)
}
const cmp = (path, a, b) => {
  if (show(a) !== show(b)) {
    drift.push(`${path}: committed ${show(a)}, recomputed ${show(b)}`)
  }
}

if (ev.rows.length !== METRICS.length) {
  fail(`${ev.rows.length} rows committed, the input has ${METRICS.length} metrics`)
} else {
  for (const [i, [name, a, b]] of METRICS.entries()) {
    const r = ev.rows[i]
    const fresh = judge(a, b, n, { label: name })
    cmp(`rows[${i}].label`, r.label, name)
    for (const k of ['a', 'b', 'delta', 'rows', 'mde', 'mdeRows', 'ratio', 'verdict', 'sayable']) {
      cmp(`rows[${i}].${k}`, r[k], fresh[k])
    }
    cmp(`rows[${i}].halfWidthPp`, r.halfWidthPp, Number(halfWidth(a, n).toFixed(2)))
    cmp(`rows[${i}].nNeeded`, r.nNeeded, nNeeded(a, Math.abs(fresh.delta)))
    cmp(`rows[${i}].mcnemar`, r.mcnemar, mcnemarRange(Math.round((Math.abs(fresh.delta) / 100) * n), n))
    cmp(
      `rows[${i}].paired`,
      r.paired,
      [0.5, 1, 2, 5, 10]
        .map((pd) => ({ discordantPercent: pd, nNeeded: nNeededPaired(Math.abs(fresh.delta), pd) }))
        .filter((x) => x.nNeeded !== null),
    )
  }
}

const signs = new Set(ev.rows.filter((r) => r.delta !== 0).map((r) => Math.sign(r.delta)))
cmp('totals.refused', ev.totals.refused, ev.rows.filter((r) => r.verdict === 'refused').length)
cmp('totals.different', ev.totals.different, ev.rows.filter((r) => r.verdict === 'different').length)
cmp('totals.indistinguishable', ev.totals.indistinguishable, ev.rows.filter((r) => r.verdict === 'indistinguishable').length)
cmp('totals.directionsDisagree', ev.totals.directionsDisagree, signs.size > 1)
/*
 * The headline row, by name.
 *
 * The three totals below are the numbers the page leads with, and they used to
 * be read off `ev.rows[0]` here and chosen as `rows[0]` where the file is
 * written, so the gate and the page agreed about a position rather than about a
 * metric. Reordering the metrics would have moved both together and this would
 * still have printed ok.
 */
const headlineIndex = ev.rows.findIndex((r) => r.label === ev.headlineMetric)
if (headlineIndex < 0) {
  fail(
    `evaluation.json says its headline metric is ${JSON.stringify(ev.headlineMetric)}, and no row carries that label`,
    `the rows are ${ev.rows.map((r) => JSON.stringify(r.label)).join(', ')}`,
  )
}
const headline = ev.rows[headlineIndex] ?? ev.rows[0]

cmp('totals.detectableRows', ev.totals.detectableRows, headline.mdeRows)
cmp('totals.thresholdOverMeasured', ev.totals.thresholdOverMeasured, headline.ratio)

// The minimum detectable effect is the number the refusal turns on, so it is
// recomputed from first principles rather than read back out of the row it
// already appears in. The metric it recomputes is the one named as the
// headline, located in this file's own independent copy of the inputs.
const headlineMetric = METRICS.find(([name]) => name === ev.headlineMetric) ?? METRICS[0]
cmp('the minimum detectable effect', headline.mde, Number(minimumDetectable(headlineMetric[1], n).toFixed(2)))

/*
 * The two dates, which nothing used to check.
 *
 * A mutation campaign on 2026-12-22 cut `new Date().toISOString().slice(0, 10)`
 * to `slice(0, 11)` and to `slice(1, 10)` in the generator, and both mutants
 * survived every gate: a malformed date went into `built`, into the footer and
 * onto the page, and no gate here could read it. The page prints both dates, so
 * both are held to being dates, and `built` is held to being on or after the
 * day the data was measured, because arithmetic cannot run before its input
 * exists.
 */
const ISO_DAY = /^\d{4}-\d{2}-\d{2}$/
for (const [name, value] of [
  ['built', ev.built],
  ['source.measuredAt', ev.source.measuredAt],
]) {
  if (!ISO_DAY.test(String(value))) {
    fail(`${name} is ${JSON.stringify(value)}, which is not a date`, 'the page prints it in a sentence a reader is asked to trust')
  } else if (Number.isNaN(Date.parse(value))) {
    fail(`${name} is ${JSON.stringify(value)}, which is shaped like a date and is not one`)
  } else if (new Date(`${value}T00:00:00Z`).toISOString().slice(0, 10) !== value) {
    /*
     * Date.parse accepts a day that does not exist and rolls it forward:
     * 2026-02-30 comes back as 2026-03-02, 2026-04-31 as 2026-05-01, and both
     * passed this gate. The auditor named it on 2026-12-24. Asking the date to
     * come back as itself is what rejects them.
     */
    fail(
      `${name} is ${JSON.stringify(value)}, a day that does not exist`,
      `Date.parse takes it and rolls it to ${new Date(`${value}T00:00:00Z`).toISOString().slice(0, 10)}, so the page would print a date nothing happened on`,
    )
  }
}
if (ISO_DAY.test(String(ev.built)) && ISO_DAY.test(String(ev.source.measuredAt)) && ev.built < ev.source.measuredAt) {
  fail(
    `the figures say they were computed on ${ev.built} from data measured on ${ev.source.measuredAt}`,
    'the arithmetic cannot have run before the measurement it is arithmetic about',
  )
}

if (drift.length > 0) {
  fail(
    `the committed figures disagree with the library in ${drift.length} place${drift.length === 1 ? '' : 's'}`,
    drift.join(String.fromCharCode(10) + '      '),
  )
} else {
  console.log(`  ok      ${ev.rows.length} metrics and ${Object.keys(ev.totals).length} totals recompute to exactly what is committed`)
}

if (failed > 0) {
  console.error('\nA generated file nobody regenerates is a cache, and a cache nobody invalidates is a lie with a timestamp.')
  process.exit(1)
}

console.log('power: every figure recomputes from the committed evaluation')
