#!/usr/bin/env node
// Reproduces every number in the video from sim.js.
//   node run.js                 100,000 runs per scenario, seeds 1..100000
//   node run.js --runs 10000    fewer runs
//   node run.js --seed 500001   a different, independent batch
//   node run.js --json          machine-readable output
const { simulate } = require('./sim.js');

const arg = (name, def) => { const i = process.argv.indexOf('--' + name); return i > 0 ? process.argv[i + 1] : def; };
const RUNS = +arg('runs', 100000), SEED = +arg('seed', 1), JSON_OUT = process.argv.includes('--json');

const BASE = { kiev: 1, japan: 0.05, winterKit: false, warned: false, startShift: 0 };
const SCENARIOS = [
  ['Historical assumptions', {}],
  ['Winter clothing for the Wehrmacht', { winterKit: true }],
  ['Japan attacks the USSR', { japan: 1 }],
  ['Invasion starts May 15', { startShift: 5 }],
  ['No detour to Kyiv', { kiev: 0 }],
  ['Stalin heeds the warnings', { warned: true }],
  ['Reserves as German intel expected', { reserves: 0.56 }],
];
const OUTCOMES = ['Soviet collapse', 'Moscow falls', 'Halted at Moscow', 'Stalled early', 'German debacle'];

const results = SCENARIOS.map(([name, mod]) => {
  const p = { ...BASE, ...mod }, n = [0, 0, 0, 0, 0];
  let fallen = 0, lossA = 0, lossR = 0;
  for (let i = 0; i < RUNS; i++) {
    const s = simulate(p, SEED + i);
    n[s.outcome]++; if (s.fallWeek !== null) fallen++; lossA += s.lossA; lossR += s.lossR;
  }
  const pct = x => +(100 * x / RUNS).toFixed(1);
  return {
    scenario: name,
    outcomes: Object.fromEntries(OUTCOMES.map((o, k) => [o, pct(n[k])])),
    moscowFalls: pct(fallen),              // Moscow taken at any point (includes collapse)
    germanLosses: Math.round(lossA / RUNS) * 1000,  // average, killed + wounded + frozen
    sovietLosses: Math.round(lossR / RUNS) * 1000,
  };
});

if (JSON_OUT) { console.log(JSON.stringify({ runs: RUNS, firstSeed: SEED, results }, null, 1)); process.exit(0); }

const fmt = x => x.toLocaleString('en-US');
console.log(`${fmt(RUNS)} runs per scenario, seeds ${fmt(SEED)}–${fmt(SEED + RUNS - 1)}\n`);
const f1 = x => x.toFixed(1) + '%';
console.log('Scenario'.padEnd(36) + 'Moscow taken*'.padStart(14) + OUTCOMES.map(o => o.padStart(18)).join('') + 'German losses'.padStart(16));
for (const r of results) {
  console.log(r.scenario.padEnd(36) + f1(r.moscowFalls).padStart(14) +
    OUTCOMES.map(o => f1(r.outcomes[o]).padStart(18)).join('') + fmt(r.germanLosses).padStart(16));
}
console.log('\n* Moscow taken at any point = "Moscow falls" + almost all "Soviet collapse" runs (the number shown in the video\'s "dials" chart).');
console.log('\nMonte Carlo noise: with 10,000 runs a share around 15% varies by about ±0.7 points (95%).');
