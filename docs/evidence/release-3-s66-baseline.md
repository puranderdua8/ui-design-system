# S66: eval baseline for `@puranderdua/ui` 1.0.1 (2026-12-18)

Twelve prompts (`evals/prompts/`), one run each. The maintainer chose 12 runs instead of the 36 in spec 5.7, on Sonnet 5.5. Saved output: `evals/baseline-1.0/<prompt>/run-1/`, git-ignored, so it exists only on the maintainer's machine (D-181).

## Conditions

S86 has to use the same ones for a comparison to mean anything.

- A new Vite + React 19.3.1 + Tailwind 4.3.5 app in a temporary folder, with `@puranderdua/ui` 1.0.1 and its two CSS imports. No agent files.
- `claude -p --safe-mode` (no CLAUDE.md, skills from plugins, hooks or MCP servers; every run's start event lists none), `claude-sonnet-5-5`, effort `medium`, Claude Code 2.1.352, the maintainer's login.
- Bash sandboxed to the app folder; `~/Documents` not readable; no web tools. Runs 2 to 12 also had the scheduling and cross-session tools turned off; run 07 (the pilot, done first) had them and did not use them.

The exact arguments are in `evals/run.mjs`.

## Counts

Printed by `node evals/report.mjs`.

| Prompt               | Builds | Raw elements | of which replaceable | Invented props (final) | Prop errors seen | Tokens  | Output tokens | Cost (USD) | Seconds | Turns | Denials |
| -------------------- | ------ | ------------ | -------------------- | ---------------------- | ---------------- | ------- | ------------- | ---------- | ------- | ----- | ------- |
| 01-site-studio       | yes    | 21           | 4                    | 0                      | 0                | 589350  | 12890         | 0.36       | 87      | 23    | 2       |
| 02-site-pricing      | yes    | 13           | 4                    | 0                      | 2                | 318281  | 6782          | 0.27       | 50      | 19    | 1       |
| 03-shop-product      | yes    | 43           | 0                    | 0                      | 0                | 811161  | 17807         | 0.51       | 125     | 25    | 2       |
| 04-shop-cart         | yes    | 24           | 1                    | 0                      | 0                | 758426  | 20514         | 0.52       | 127     | 27    | 2       |
| 05-dashboard-sales   | yes    | 56           | 2                    | 0                      | 0                | 552798  | 18065         | 0.48       | 105     | 23    | 3       |
| 06-dashboard-support | yes    | 8            | 0                    | 0                      | 0                | 896122  | 22207         | 0.54       | 137     | 27    | 3       |
| 07-form-settings     | yes    | 3            | 0                    | 0                      | 0                | 309896  | 14734         | 0.42       | 83      | 19    | 2       |
| 08-form-signup       | yes    | 10           | 0                    | 0                      | 0                | 561154  | 20307         | 0.49       | 129     | 27    | 2       |
| 09-theme-restaurant  | yes    | 16           | 3                    | 0                      | 0                | 880800  | 28139         | 0.66       | 166     | 31    | 4       |
| 10-theme-festival    | yes    | 19           | 3                    | 0                      | 0                | 700821  | 14922         | 0.50       | 100     | 23    | 4       |
| 11-motion-hero       | yes    | 14           | 1                    | 0                      | 0                | 1051144 | 22512         | 0.67       | 145     | 23    | 4       |
| 12-motion-checkout   | yes    | 32           | 1                    | 0                      | 0                | 444798  | 10449         | 0.42       | 71      | 22    | 1       |

**Totals:** 12 of 12 build. 259 raw elements, 19 of them replaceable. No invented prop left in the finished code; 2 prop errors seen while working. 7,874,751 tokens (209,328 output), $5.84 at list price.

Raw elements by tag: div 46, span 28, path 22, a 15, th 13, li 10, td 10, rect 10, header 8, main 7, tr 7, form 6, g 6, strong 5, ellipse 4, svg 4, table 4, tbody 4, dd 4, dt 4, address 3, footer 3, nav 3, thead 3, ul 3, dl 3, p 3, br 3, caption 2, section 2, details 2, summary 2, line 2, time 2, h2 1, figure 1, search 1, canvas 1, blockquote 1, circle 1.

## What the numbers mean

- **Builds** is `tsc --noEmit` and `vite build` with the app's original config, run after the agent finished.
- **Raw elements** counts lowercase JSX tags in `src/**/*.tsx`. **Replaceable** is the part that 1.0 has a component for: `a`, `button`, `h1` to `h6`, `input`, `label`, `p`, `select`. Most of the rest (`div`, `svg`, tables, lists) has no 1.0 component, so the total is not an error count.
- **Invented props** are TypeScript "Property does not exist" errors. **Seen** counts that message in the agent's tool results, so it also catches the ones it fixed. Values that are wrong for a real prop are not counted.
- **Tokens** is input, cache write, cache read and output together; most is cache read.

## Limits

- One run per prompt: there is no measure of how much a prompt varies between runs.
- 30 tool calls were denied for lack of approval, among them attempts to take screenshots with the installed Chrome and to write check scripts outside the app. No run could be asked to approve them, so these agents checked their work less than they might in a normal session.
- Nobody looked at the pages. Quality of the result is not measured here; S86 scores the saved code with the checker.
- The saved runs (source, replies, results, transcripts) are not in the repository. If the folder is lost, S86 has no code to score: a new run costs about the same and will not produce the same code.
