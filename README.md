# Operation Barbarossa – an open Monte Carlo model

A deliberately simple model of the German invasion of the Soviet Union, June 1941 to March 1942, run thousands of times with chance, weather and supply. It is the model behind the video **“I Simulated Operation Barbarossa 10,000 Times”**.

- **Try it yourself:** [michaelglaubitz.github.io/barbarossa-simulation](https://michaelglaubitz.github.io/barbarossa-simulation/) – change the assumptions and run 1,000 to 100,000 campaigns in your browser.
- **Reproduce every number:** `node run.js` (Node.js 18 or newer, no dependencies).
- **Read the model:** [`sim.js`](sim.js), about 100 lines, fully commented.

> The percentages show what follows from *my* assumptions – not what had to happen. If you think an assumption is wrong, change it and tell me what you get. That is the point of publishing it.

## Results

`node run.js` – 100,000 runs per scenario, seeds 1–100,000:

| Scenario | Moscow taken* | Soviet collapse | Moscow falls, USSR fights on | Halted at Moscow | Stalled early | German debacle |
|---|---:|---:|---:|---:|---:|---:|
| Historical assumptions | 16.8% | 3.4% | 13.4% | 45.8% | 36.3% | 1.1% |
| Winter clothing for the Wehrmacht | 16.8% | 3.4% | 13.4% | 46.0% | 37.2% | 0.0% |
| Japan attacks the USSR | 28.3% | 10.9% | 17.4% | 46.8% | 25.0% | 0.0% |
| Invasion starts May 15 | 27.3% | 5.4% | 21.9% | 41.0% | 28.1% | 3.5% |
| No detour to Kyiv | 1.7% | 0.4% | 1.4% | 25.9% | 71.1% | 1.2% |
| Stalin heeds the warnings | 3.0% | 0.6% | 2.4% | 18.5% | 77.8% | 0.7% |
| Reserves as German intelligence expected | 69.0% | 24.7% | 44.3% | 26.0% | 5.0% | 0.0% |

\* Moscow taken at any point. Average German losses: 1,171,000 with the historical assumptions, 892,000 with winter clothing.

### What if German intelligence had been right?

On August 11, 1941, Franz Halder, chief of the army general staff, noted in his war diary that the Germans had reckoned with about 200 Soviet divisions and had already identified 360. The misjudgement concerned less the armies at the border than what the Soviet Union could bring up behind them. The `reserves` parameter scales exactly that – the second strategic echelon, the weekly replacements and the Siberian divisions. At 0.56 (200 / 360), the historical outcome turns into the exception: Moscow is taken in more than two runs out of three, usually by the end of September, and the Soviet Union collapses in one run out of four. In other words, within this model the German plan was not detached from reality – it was built on a wrong number.

Caution: the model lets the Soviet Union collapse once its strength drops below 1.1 million. With small reserves this threshold is reached far more often, so the size of the effect depends strongly on that assumption. The direction does not.

**Why the video shows slightly different numbers.** The video used one batch of 10,000 runs (for example 45.2% / 13.6% / 3.5% instead of 45.8% / 13.4% / 3.4%). With 10,000 runs, a share around 15% fluctuates by about ±0.7 percentage points, so every number in the video lies within that noise of the 100,000-run values above. All statements in the video hold: Moscow falls in about one run out of six, the Soviet Union collapses in about one out of thirty, a Japanese attack makes the collapse about three times as likely, and Stalin heeding the warnings cuts Moscow's fall to about three percent.

## Single runs

The page can replay any single campaign week by week: the front of the run, the occupied area, the real front on the same date for comparison, the key events (Kyiv, Typhoon, mud, counteroffensive) and the outcome with losses. A run is identified by its seed; `#…&run=<seed>` in the address opens it directly, so a link can be shared.

The three runs shown in the video use the historical assumptions:

| In the video | Seed | What happens |
|---|---:|---|
| “Run 4,217” – Moscow falls | 16171141 | Typhoon is faster, only two and a half weeks of mud, Moscow falls on November 16, the Soviet Union fights on |
| The rare collapse | 11459336 | Moscow falls in mid-October and the Soviet Union collapses |
| Army Group Centre destroyed | 11403903 | the attack stalls 116 km short of Moscow, the winter counteroffensive throws the Wehrmacht back far beyond the real line |

(In the video, the first run is called “run 4,217 of 10,000”; in the code it is seed 16171141.)

Dates follow the model's week count: the value of week *i* is shown at June 22, 1941 + *i* weeks.

## How the model works

One axis, Brest → Moscow (1,050 km), in weekly steps from June 22, 1941 to the end of March 1942. Each run draws its own random values for strengths, weather and supply; the same seed always gives the same run.

Every week:

1. **Weather.** An autumn mud season (starts around mid-October, lasts about four weeks) and winter from late November. Mud cuts German combat power to 45% and halves railway progress; deep winter costs the Germans frost casualties.
2. **Supply.** The railhead follows the front at about 30 km per week. The further the front runs ahead of it, the weaker the attack: power × 1 / (1 + (gap / 380 km)²).
3. **The Kyiv decision** (weeks 8–13, mid-August to mid-September). With the detour, the central front barely moves, but week 12 closes the Kyiv pocket (up to 620,000 Soviet soldiers) and the October offensive (Typhoon) is stronger. Without it, the centre is stronger in August and September, but an intact Soviet south threatens the flank afterwards.
4. **Combat.** If German power exceeds Soviet power, the front advances (up to 220 km per week) and both sides take losses. Otherwise the Germans defend with a defender's advantage, and from late November the Red Army can counterattack.
5. **Replacements and learning.** Both sides receive replacements; the Red Army's effectiveness per soldier rises every week, the Wehrmacht's falls slowly. If Japan stays out of the war, Siberian divisions arrive from mid-October.
6. **Moscow.** If the front reaches Moscow, the city falls. With a chance of 18% (more if Japan attacks or the Red Army is weak) the Soviet Union collapses; otherwise it fights on with a 30% cut in replacements.

**Outcomes** at the end of March 1942: *Soviet collapse* · *Moscow falls, USSR fights on* · *Halted at Moscow* (got within 150 km) · *Stalled early* (never closer than 150 km) · *German debacle* (thrown back more than 250 km from the furthest point, or German strength below 1.9 million).

## Assumptions

All values in thousands of soldiers unless noted. “±” is one standard deviation of the random draw. Week 0 = June 22, 1941.

| Assumption | Value | Where in `sim.js` |
|---|---|---|
| German and allied strength in the East | 3,300 ± 100 | `A` |
| Soviet strength in the western districts | 2,900 ± 150 (3,150 if Stalin heeds the warnings) | `R` |
| Soviet effectiveness per soldier (German = 1.0) | 0.30 ± 0.03 (0.37 if warned), +0.008 per week, +0.018 from week 22, max 0.75 | `qR` |
| German effectiveness | 1.0, −0.004 per week, min 0.75 | `qA` |
| Second Soviet strategic echelon | +95 per week in weeks 2–6 | `R+=95` |
| Soviet replacements | 120 per week, 175 from week 3 (×0.7 after Moscow falls, ×0.85 if Japan attacks) | `inflow` |
| German replacements | 10 per week, 28 from week 4 | `A+=` |
| Siberian reserves | +55 per week in weeks 18–23, only if Japan stays out | `!japan` |
| Share of the real Soviet reserves | 1.0 (German intelligence estimate: about 0.56); scales second echelon, replacements and Siberian reserves | `res` |
| Probability that Japan attacks the USSR | 5% | `p.japan` |
| Railway progress | 30 ± 6 km per week (min 15), half in mud | `railSpeed` |
| Mud season | starts week 16 ± 1.2, lasts 4 ± 1 weeks (min 2) | `mudStart`, `mudLen` |
| Winter | from week 23; frost losses 0.6% of German strength per week × severity (1 ± 0.25); ×0.35 with winter clothing | `attrA` |
| Kyiv detour | central advance ×0.12 in weeks 8–12; Kyiv pocket in week 12: min(25% of Soviet strength, 620 ± 80) | `centerMove`, `enc` |
| Concentration for Typhoon | ×1.55 in weeks 14–17 and ×1.2 in weeks 20–22 (×1.2 / ×1.1 without the Kyiv detour) | `powerMod` |
| Advance per week | min(220 km, 95 km × (P − 1)^0.8), P = German/Soviet power | `adv` |
| Soviet collapse | 18% when Moscow falls (+20% if Japan attacks, +15% if Soviet strength < 2,000); always below 1,100 | `pc` |

## Calibration

The model was tuned so that runs with the historical assumptions follow the real campaign and the real outcome – the attack stalls in front of Moscow – is the most common result. The calibration target is the real distance of the front to Moscow by week (`HIST` in [`geo.js`](geo.js)): about 400 km in mid-July, 345 km in late August, 30 km in early December, then pushed back to about 200 km by the end of March.

**Sources.** The parameter values are rough estimates in the range of commonly cited figures; sources for the individual values are not yet listed here. If you know better figures, please open an issue.

## Limitations

- **One axis.** The northern and southern fronts appear only indirectly (the Kyiv decision, the flank threat). Leningrad, the Crimea and Rostov are not modelled.
- **No politics.** A collapse is a simple probability, not a model of the Soviet state, and the model does not ask what Germany would have done after taking Moscow.
- **Hand-set parameters.** Most values are rough estimates, not fitted statistically. Different, equally defensible values could shift the percentages noticeably – try it.
- **The Kyiv question is disputed.** The model implements one side of a debate among historians: that skipping Kyiv would have exposed Army Group Centre's flank. Change the `!kiev` lines in `sim.js` to test the other side.
- **The human cost is not modelled.** The war against the Soviet Union was planned as a war of annihilation. The Hunger Plan, the murder of Soviet prisoners of war and the Holocaust behind the front are not in these numbers – and they would not have ended with a German victory.

## Files

| File | Content |
|---|---|
| `sim.js` | The model: one function `simulate(scenario, seed)` |
| `run.js` | Reproduces all tables (`--runs`, `--seed`, `--json`) |
| `index.html` | Interactive page: assumptions, results, map, single runs week by week, shareable links |
| `geo.js`, `land.js` | Map projection, cities, approximate front lines, calibration data, simplified coastline (schematic, not survey-accurate) |
| `fonts/` | Archivo Narrow and Source Sans 3 (SIL Open Font License) |

## License

Code: MIT (see `LICENSE`). Fonts: SIL Open Font License 1.1 (see `fonts/`).
