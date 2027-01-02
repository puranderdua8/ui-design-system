# Release 3 plan: elements for every framework

**Status: current** (since S64, 2026-12-18). This file always holds the current release (D-054); Release 2 is archived in [`plans/release-2.md`](plans/release-2.md). To run it, follow the [runbook](release-3-runbook.md). The design is in [`release-3-spec.md`](release-3-spec.md) ("the spec"); session prompts name the sections to read.

## Goal

Done when all are true:

1. **A shared core, React first.** Everything a component does lives in `tokens` and `elements`, which contain no framework code. `ui` is a thin React layer on top. Plain HTML and React with Next.js are tested in CI; a Vue and an Angular wrapper are written twice as a throwaway proof (S75, S127) and built for real only when someone needs one (spec 2.9).
2. **Any product.** Seven templates (landing, story, shop, dashboard, article, settings, assistant) are built only from the system's own parts.
3. **Dark mode, density and real motion** in five themes, with contrast proven in every theme and mode.
4. **Nothing broke.** `@puranderdua/ui` 1.x kept its contract to the end; 2.0.0 has a guide and a codemod.
5. **Agents use it correctly.** The eval score is higher than the S66 baseline, and a session starts from under 6,000 tokens.
6. **Production-ready bar.** The [Definition of Done](#definition-of-done-every-release) holds for `tokens` 1.0.0, `elements` 1.0.0 and `ui` 2.0.0.

## Milestones

| Milestone                | Sessions  | npm release                                    | Gate at the end                               |
| ------------------------ | --------- | ---------------------------------------------- | --------------------------------------------- |
| **Phase 1: Base**        |           |                                                |                                               |
| M23 Agent workflow       | S64–S66   | none                                           | A fresh session starts from the handoff alone |
| M24 Foundations          | S67–S74   | ui 1.1.0                                       | Contrast passes in 5 themes × 2 modes         |
| M25 Element platform     | S75–S81   | tokens 0.1.0, elements 0.1.0, ui 1.2.0         | **G1** at S75: go or no-go                    |
| M26 AI layer             | S82–S87   | elements 0.2.0                                 | Eval score above S66                          |
| **Phase 2: New parts**   |           |                                                |                                               |
| M27 Controls, overlays   | S88–S95   | elements 0.3.0, ui 1.3.0                       | Screen-reader pass on every overlay           |
| M28 Frame and data       | S96–S103  | elements 0.4.0, ui 1.4.0                       | **G2:** continue, or stop here                |
| M29 Motion               | S104–S109 | elements 0.5.0, ui 1.5.0                       | No long task while scrolling                  |
| M30 Assistant parts      | S110–S112 | elements 0.6.0, ui 1.6.0                       | Streaming text announced once                 |
| **Phase 3: Move, prove** |           |                                                |                                               |
| M31 Port the 25          | S113–S120 | elements 0.7.0, ui 2.0.0-rc.1 (npm tag `next`) | **G3:** old tests pass, no Radix import       |
| M32 Templates            | S121–S127 | elements 0.8.0                                 | Same screen in HTML and React; wrapper proof  |
| M33 Site and Builder     | S128–S134 | none (site)                                    | The site runs on the release candidate        |
| M34 Release 2.0.0        | S135–S139 | tokens 1.0.0, elements 1.0.0, ui 2.0.0         | **G4:** no open critical or serious finding   |

**76 sessions planned; budget about 100.** Release 1 needed 26 review and fix sessions for 23 feature sessions.

**Fix sessions.** When a milestone needs one, number it after the session it repairs: `S83b`. The plan's numbers never shift.

**What may run in parallel.** One session at a time is the default, because most sessions touch `index.ts`, the manifest and the handoff. Two exceptions are safe: S75 is throwaway and may run any time after S66; S132 and S133 (Builder, site only) may run any time after M24.

## Gates

| Gate   | When | Question                                                            | If no                                                                                                  |
| ------ | ---- | ------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| **G1** | S75  | Do the six questions in S75 all have a yes, or a fix we accept?     | Components stay in React with `.module.css`. Rewrite M25 and M27 to M31 before continuing; M24 is kept |
| **G2** | S103 | Is the next thing people need still more parts?                     | Stop. Old and new components work side by side; websites, shops and dashboards are covered             |
| **G3** | S120 | Did every old test pass on the ported component, or is it recorded? | The component stays on Radix in the candidate; add an `S120b`                                          |
| **G4** | S138 | Is any critical or serious finding open?                            | Another fix session, not a release                                                                     |

The maintainer decides every gate. The session brings the evidence and a recommendation.

## Working rules for Release 3 (D-173)

1. **One PR per session.** Branch `s<n>-<slug>` from updated `main`. No branch lives longer than three sessions.
2. **1.x stays 1.x.** Until M31, every change to `packages/ui` is additive under [`versioning.md`](versioning.md). From S113 the ports live on `main` and are released only as `2.0.0-rc.*`; fixes for 1.x go to the branch `ui-1.x`.
3. **One owner per exported name.** A name exported from `ui` is either today's React component or a wrapper around an element, never both. An element built before its port (Button, Field, Input) is tested but not exported from `ui` until M31.
4. **Choose the kind first** (spec 2.2). Write it down before writing code.
5. **Start with the test rig, not with Storybook.** A component is proven in the two consumer apps (plain HTML, Next.js), then documented.
6. **Nothing from a framework in the core.** If a wrapper needs logic, the logic belongs in the element. `check-core` enforces it from S76.
7. **Prove a new check** by planting a fault, watching it fail, then removing the fault.
8. **Look at it.** A session that changes something visible ends with screenshots at 375 px and 1280 px, light and dark, in the PR.
9. **Kickoff check.** The first session of M26 and every later milestone starts by comparing its milestone's prompts with the decisions recorded since D-174, and proposes edits to this file before any code.
10. **No invented results.** Research, measurements and test runs are written down only after they happened.
11. The maintainer merges, publishes, tags and deploys. The AI never does.

## How to run every session

**S64** had its own start prompt in the [runbook](release-3-runbook.md#step-2-switch-over-before-s64), because the files had not moved yet. **From S65,** start in a fresh Claude Code session with:

> Read CLAUDE.md and docs/HANDOFF.md, then only the "S<n>" section of docs/PLAN.md and the spec sections it names. Do only that session's task. Show me a short plan before editing, then implement. Stop when the "Done when" checks pass.

End, from S66 (S65 ends with the prompt in the [runbook](release-3-runbook.md#step-3-the-loop-for-one-session)):

> /close-session

**If a session runs over 60 minutes:** stop, write what is left into the handoff's "Next", commit, and continue in a fresh session.

**Pre-approved dependencies,** only in the session that names them, at exact versions: `lit`, `@lit/react`, `@lit-labs/ssr`, `@lit-labs/ssr-client`, `@lit-labs/ssr-react`, `@lit-labs/ssr-dom-shim`, `@custom-elements-manifest/analyzer`, `@storybook/web-components-vite`, `es-module-shims` (site and docs only). The throwaway Vue and Angular proofs may install their framework. Anything else needs asking first.

### Definition of Done (every release)

Everything in the Release 2 list still applies (in [`plans/release-2.md`](plans/release-2.md#definition-of-done-every-release)). From S78, add:

- Both consumer apps pass against the packed tarballs, not the workspace, and the HTML app has no React installed.
- `check-core` passes: no framework import, type or dependency in `tokens` or `elements`.
- The server-rendering checks pass in Chromium, Firefox and WebKit: complete HTML with JavaScript off, no console error, events and object properties work after load, streaming, page-to-page navigation.
- `npx @puranderdua/elements check` passes on the site and every template (from S84).
- Size budgets hold: the script and CSS of one element, of a template page and of the whole set are recorded, and none grows by more than 10% without a line in the CHANGELOG.
- The eval score is recorded in `docs/evidence/` and is not lower than the last release (from S87).
- A [fresh-context review](#milestone-review) of the milestone has no open critical or serious finding.

### Milestone review

Once per milestone, before the release-prep session, in a fresh Claude Code session:

> Review only, no fixes. Read CLAUDE.md, the spec sections and the plan section for milestone M<n>, and the diff since the last release tag. Do not read PROGRESS.md or the handoff. Run the checks. Look at the result in a browser by mouse and keyboard, light and dark. Write findings with evidence and a severity (critical, serious, minor) to `docs/audits/<date>-m<n>-review.md`.

Critical and serious findings are fixed in the release-prep session or an `S<n>b`.

**Site e2e (D-182).** CI does not run it on PRs. Once per milestone, before it is closed, the maintainer runs `gh workflow run e2e.yml --ref main` (or the "Site e2e" workflow in the Actions tab). A milestone is not complete until it passes; failures are fixed like a serious finding.

---

## Phase 1: Base

## M23 Agent workflow

### S64: Switch to Release 3, handoff file (60 min)

**You do first:** Release 2 is launched (S63 done). Run the [switch-over checklist](release-3-runbook.md#step-2-switch-over-before-s64).

**Prompt:**

> S64. Read docs/PLAN-release-3.md down to "Phase 1" and spec 5.5. Two parts.
>
> **Switch:** `git mv docs/PLAN.md docs/plans/release-2.md` with an "Archived" note in the style of `plans/release-1.md`, then `git mv docs/PLAN-release-3.md docs/PLAN.md` and set its status line to current. Fix every link to both files. Update the release lines in CLAUDE.md, README and PROGRESS.
>
> **Handoff:** create `docs/HANDOFF.md` in the format of spec 5.5 and `scripts/check-handoff.mjs` (at most 40 lines, all five headings, the commit exists), with a test, wired into `pnpm check`. Add a one-line index of every decision at the top of DECISIONS.md, with superseded ones marked. Cut CLAUDE.md to the rules every session needs; move the rest to the file that owns the subject and link it. Change "End of every session" to write the handoff. Remove no rule: list where each one went in the PR.

**Done when:** a fresh session given only the new start prompt can say what S65 is and which files it needs; CLAUDE.md, the handoff and one session section are under 6,000 tokens together (show how it was counted); a handoff with a fake commit fails the check.

### S65: Two maintainer skills (60 min)

**Prompt:**

> S65. Read spec 5.4. First make one small real change without a skill (choose a genuine item from the parking lot) and note what went wrong or was forgotten. Then write `.claude/skills/add-component/SKILL.md` and `.claude/skills/close-session/SKILL.md`, each under 80 lines, fixing only what failed. `add-component` covers today's React components; S77 extends it to elements. `close-session` runs the Done-when checks, rewrites the handoff, appends a short PROGRESS entry with start and end time, adds decisions, commits, pushes and opens the PR.

**Done when:** one small real change is made from start to PR using only the skills, in a fresh session; `check-handoff` passes.

### S66: Eval prompts and baseline (60 min)

**Prompt:**

> S66. Read spec 5.7. Write twelve prompts in `evals/prompts/` that cover a simple site, a shop, a dashboard, a form, a themed page and one animated moment; none names a component. Write `evals/run.mjs`: for each prompt it creates a fresh app with the newest published `@puranderdua/ui` 1.0.x, runs Claude Code headless once with no extra files, and saves the output, the token count and whether it builds. Start the 36 runs (three per prompt) early; they are slow. Save the results in `evals/baseline-1.0/` without `node_modules`, so S86 can score them with the finished checker. Record what you can count now (builds or not, raw elements, invented props, tokens) in `docs/evidence/`.

**You do:** say how much usage the 36 runs may spend before they start. Twelve runs are enough if you prefer.
**Done when:** the outputs are saved and the counts are in `docs/evidence/`.

## M24 Foundations → ui 1.1.0

### S67: Defaults for new tokens (60 min)

**Prompt:**

> S67. Read spec 3.1 and D-095, D-100. Add `tokens/defaults/` as a set the resolver reads before the theme, and teach `scripts/lib/resolver.mjs`, `build-tokens.mjs` and `validate-tokens.mjs` about it: a theme may override a default and need not define it; a theme that defines something with no default and no Base key still fails. Write the defaults into `foundations.css` inside a low-priority cascade layer. Move nothing that exists today. Document it in `docs/themes.md`.

**Done when:** the theme files published in 1.0.0 render unchanged with the new `foundations.css` (compare computed values, not files); a planted missing key and a planted unknown key both fail.

### S68: Dark role map (60 min)

**Prompt:**

> S68. Read spec 3.2 and `docs/evidence/release-3-trial/` (the Dark mode section and `dark-role-map.json`). Add `tokens/modes/dark.json`, the `mode: dark` sources in `resolver.json`, and a `[data-ds-mode="dark"]` block per theme beside the existing light selector, with `color-scheme`. Make `contrast.mjs` run every theme in both modes and name the mode in its output. Leave out roles that do not exist yet; S70 adds them. Today's light output must not change.

**Done when:** contrast passes for 4 themes × 2 modes; the light CSS is byte-identical apart from the added block; a planted failing pair in dark only is caught.

### S69: Theme, mode and direction as attributes (60 min)

**Prompt:**

> S69. Read spec 3.6, D-092 and D-098. Make `data-ds-theme`, `data-ds-mode` (`light`, `dark`, `system`) and `dir` work on any element without React, nested in any order. `ThemeScope` gains `mode` and writes the same attributes; `ScopedPortal` carries them. Ship a small inline script, as text to copy, that applies a stored mode before first paint. Add a mode switch to the Storybook toolbar.

**Done when:** a plain HTML page with a dark block inside a light page, and the reverse, shows the right computed colours; no flash on reload in three browsers; an open Select keeps the mode of its scope.

### S70: Colour roles and state layers (60 min)

**Prompt:**

> S70. Read spec 3.3 and the Dark mode section of the trial. Add the new roles with defaults, in light and dark: tonal, danger, soft accent, success, warning, info, muted surface, `input.fg`, six chart colours. Point Input and Select at `input.fg` and remove the temporary B06 fix. Add one state-layer recipe (8, 10, 10, 16 percent). Put every role in the contrast matrix for each tone it is used on, and check the chart colours for the three common kinds of colour-vision deficiency.

**Done when:** the matrix passes in 4 themes × 2 modes; typed text is readable in fields on every tone; a planted pair of look-alike chart colours fails.

### S71: Springs, tempo, character (60 min)

**Prompt:**

> S71. Read spec 3.4. Add spring tokens (stiffness and damping ratio) to the defaults. The build samples each into a CSS `linear()` curve with its settling time and writes `--ds-motion-spring-*`. Use the fewest points that keep the error under 1%. Add `tempo`, a character per theme, and one travel multiplier that becomes 0 under reduced motion. Keep today's durations and easings working.

**Done when:** a unit test compares sampled curves with the exact equation; effects springs never pass 1; with reduced motion nothing changes position and every state is still reached.

### S72: Sizes, corners, density, contrast (60 min)

**Prompt:**

> S72. Read spec 3.5. Add control sizes `xs`, `lg`, `xl`, the fluid `hero` type role, more corner steps with the nested-radius rule, `data-ds-density` on any region, and a `prefers-contrast: more` block. Add the sizes to Button, Input and Select as new prop values.

**Done when:** every target is at least 24 px in every density and size; a compact region inside a comfortable page works; nothing at today's defaults moved.

### S73: Flagship theme (60 min)

**You do first:** name the theme, and say one thing it must feel like and one it must never look like.

**Prompt:**

> S73. Read spec 3.7, D-053 and `docs/themes.md`. Write a short design idea first (colour, type, shape, motion, what makes it memorable) and show it to me with a sample before building. Then add the theme in light and dark with its own springs, tempo and corners. Fonts must be ones the site can self-host. Do not touch the other four.

**Done when:** contrast passes in 5 themes × 2 modes; you have seen a landing hero, a form and a dense table mock-up in it and said yes.

### S74: ui 1.1.0 release prep (60 min)

**Prompt:**

> S74. Release prep for ui 1.1.0. CHANGELOG, READMEs, `docs/themes.md`, the migration note for custom themes (nothing required), the full Definition of Done. Run the 1.0.0 site build against the packed tarball to show nothing moved. Do not publish or tag.

**You do:** merge, tag `v1.1.0`, approve. Then pin the site to 1.1.0 in the next site session.
**Done when:** every Definition of Done line is shown green and the PR is open.

## M25 Element platform → tokens 0.1.0, elements 0.1.0, ui 1.2.0

### S75: Trial and gate G1 (60 min, throwaway)

**Prompt:**

> S75. Throwaway: build outside the repo and commit only the report. Read spec 2 and `docs/evidence/release-3-trial/`. Build three elements: Button and a text field as enhancers, Dialog as a shadow element. Use them from plain HTML and from Next.js at the site's exact versions, server-rendered. Then write one throwaway wrapper each for Vue and Angular by following spec 2.9, to prove the core carries everything. Answer the six questions with evidence, yes or no:
>
> 1. Does a form submit with Enter and with the button, and reset?
> 2. Do VoiceOver and NVDA read the label, the help text and the error?
> 3. Is each element complete in the server's HTML, in Server Components and while streaming, with no hydration error and no layout jump?
> 4. Do theme, dark mode, density and tone reach inside the shadow root?
> 5. Does React give typed props and events, and could the Vue and Angular wrappers be written without changing the elements?
> 6. Is Lit plus Dialog under 10 KB compressed?
>
> Also find out: can enhancer wrappers be Server Components; can apps avoid `serverExternalPackages`; does it work with the site's security headers and React Compiler. Write `docs/evidence/<date>-elements-trial.md` with a recommendation.

**You do:** the screen-reader part of question 2 on your own machine (a script is in the [runbook](release-3-runbook.md#screen-reader-check-ten-minutes)), then decide **G1**. Record the decision as a D-entry.
**Done when:** the report exists, every answer has evidence, and G1 is decided.

### S76: Three packages (60 min)

**You do first:** the one-time npm setup for two new packages ([runbook](release-3-runbook.md#new-npm-packages-once-at-s76-and-s81)), step 1 only.

**Prompt:**

> S76. Read spec 2.1, 2.4, 2.5 and D-170. Create `packages/tokens` (generated themes, modes, JSON, contrast pairs) and `packages/elements` (empty but buildable). `packages/ui` depends on tokens and copies its files, so every path in its `exports` map stays. In `packages/elements`, write CSS as native imports and build two outputs: the default with the CSS inlined, and `./native/*` untouched. Extend the release workflow to three packages by tag: `v*` stays ui, plus `tokens-v*` and `elements-v*`, each publishing only its own tarball; a version with a hyphen publishes under the npm tag `next`. Add `scripts/check-core.mjs` to `pnpm check`: it fails when `tokens` or `elements` imports, types against or depends on React, Vue, Angular or any other framework. Update `check-release-tag.sh`, `clean-install.sh` and `check-rsc.sh` to pack and install all three. Update `docs/releasing.md`.

**Done when:** an app on ui 1.1.0 builds the same with the new tarball; `check-core` catches a planted React import in each core package; both outputs of a sample element work in three browsers, with the polyfill snippet for `./native` in WebKit; the tag guard rejects a wrong tag for each package.

### S77: Conventions and manifest (60 min)

**Prompt:**

> S77. Read spec 2.2, 2.3, 4.1, 4.4 and 5.1. Write the two base classes (enhancer, shadow), the registration helper and the `:not(:defined)` rules. Build `ds-button` (enhancer) and a minimal `ds-tooltip` (shadow) to settle every convention, and record the final set in one D-entry and in spec 2.3. Generate the Custom Elements Manifest with `@custom-elements-manifest/analyzer` (pre-approved), with our own fields for kind and guidance. Extend the `add-component` skill to elements, using the checklist in spec 4.4.

**Done when:** both elements follow every convention; the manifest lists their attributes, properties, events, slots and parts; two versions on one page give one warning and no crash.

### S78: Test rig (60 min)

**Prompt:**

> S78. Read spec 2.6 and 7. Create `consumers/` (outside the pnpm workspace) with two small apps: plain HTML (tokens and elements only, no React) and Next.js (through `ui`). Each installs the packed tarballs and shows the same page. One Playwright file runs against both in three browsers with axe; adding a third app later must need only a folder and a URL. Add the server-rendering checks of spec 2.6 as a suite for Next.js. Add Storybook for elements with `@storybook/web-components-vite` (pre-approved), or show that today's Storybook can host both and keep one. Run the rig in CI only when `packages/tokens`, `packages/elements` or `packages/ui` change. Plant three faults (a missing server flag, a handler on a bare element, a template in a Server Component) and show the suite catches each.

**Done when:** one command runs everything; the three planted faults were caught; CI time is recorded.

### S79: Style-only kind (60 min)

**Prompt:**

> S79. Read spec 2.2 and 2.4. Build `ds-stack`, `ds-text` and `ds-badge` as style only, in `@layer ds.components`, sharing the values of today's Stack and Text. Types for their attributes come from the manifest. Agree how a heading keeps its real `<h2>` (the element wraps it, it never replaces it) and record it.

**Done when:** a page with JavaScript off looks finished in both apps; Stack and Text match today's React output in computed styles.

### S80: Enhancer kind (60 min)

**Prompt:**

> S80. Read spec 2.2 and D-097. Build `ds-field` and `ds-input` around a real `<label>` and `<input>`: ids, `aria-describedby`, the error, the required mark, all in the page. An id the author wrote wins and gives a warning, or state why not. The field must also work around a plain `<select>` and `<textarea>`.

**Done when:** label, help text, error, autofill, submit, reset and the browser's own validation work in both apps; without JavaScript the field is usable and labelled.

### S81: React wrappers, first elements release (60 min)

**You do first:** step 2 of the [npm setup](release-3-runbook.md#new-npm-packages-once-at-s76-and-s81), on the day you release.

**Prompt:**

> S81. Read spec 2.6, 2.7 and 2.9 and the wrapper in the trial evidence. Split the generator in two: a part that reads the manifest and knows no framework, and a React template. Generate the React wrappers into `packages/ui`, following all seven rules; the Lit server packages are imported by one internal file. Teach `tsup.config.ts`, `check-client-exports` and `check-rsc.sh` about them (D-065). Enhancer and style-only wrappers follow what S75 found. Then release prep for tokens 0.1.0, elements 0.1.0 and ui 1.2.0, with the Definition of Done. The wrapped Button is tested but not exported yet; the React Button stays the owner until M31.

**You do:** merge, then release in this order: tokens, elements, ui.
**Done when:** the wrapped Button passes today's Button tests; the server-rendering suite passes through the wrappers; the PR is open.

## M26 AI layer → elements 0.2.0

### S82: Guidance for every component (60 min)

**Prompt:**

> S82. Kickoff check first (rule 9). Read spec 5.1. Add the three lines of guidance to every element and, through a side file, to the 25 React components, so the manifest describes the whole system from day one. Start from the usage notes in the stories. CI fails on a component without them. No line repeats a prop table.

**Done when:** a planted component without guidance fails CI; you have read the lines for five components and they say something a prop table does not.

### S83: Command line (60 min)

**Prompt:**

> S83. Read spec 5.2. Add the `elements` command with `find`, `show`, `tokens`, `template` (lists none yet) and `init`. It reads only the manifest in the package and the token files of `@puranderdua/tokens` (D-196), with no network. `show` prints React when the project has React and `ui` ships the component (`Badge` but not `Tooltip`, D-202), otherwise HTML; a framework with its own wrapper is added as one more template. `init` writes a marked block and is safe to run twice.

**Done when:** no answer is longer than 60 lines; twelve plain-language searches find the right component; it runs from the packed tarball in both consumer apps.

### S84: The checker (60 min)

**Prompt:**

> S84. Read spec 5.3. Add `check` with the six rules for JSX and HTML files, with the file reader separate from the rules so another file type can be added later. Use real parsers the project already has where you can; ask before adding one. Each finding has a file, a line, the rule and a fix. Allow a reasoned exception in a comment on the line above.

**Done when:** one planted fault per rule and file type is caught; the site and the consumer apps have no false alarm; it finishes on the site in under five seconds.

### S85: Builder skills (60 min)

**Prompt:**

> S85. Read spec 5.4. Run three of the eval prompts without a skill and list the failures. Then write `compose-screen` and `make-theme` in `packages/elements/skills/`, fixing only those failures, with at least three tests each. `init` tells an agent where they are.

**Done when:** each skill beats its own baseline on its tests; each is under 80 lines.

### S86: Eval runner (60 min)

**Prompt:**

> S86. Read spec 5.7. Extend `evals/run.mjs`: score old and new outputs with the same checker, with and without the package's agent files, and print one comparison table. Score the saved S66 baseline first. Run the new set three times per prompt; the baseline is one run per prompt (D-181), so say so beside the numbers.

**Note from S66:** 30 tool calls were denied in the baseline runs (`docs/evidence/release-3-s66-baseline.md`). Before new runs, fix the runner's permissions (try allowing all Bash inside the sandbox, and writes under `/tmp`), check it with one run, then re-run the 1.0 prompts under the same settings as the new ones and compare those.

**You do:** agree the usage for the runs first.
**Done when:** one command prints the comparison; the table is in `docs/evidence/`.

### S87: elements 0.2.0 release prep (60 min)

**Prompt:**

> S87. Release prep for elements 0.2.0 with the Definition of Done. Delete any skill or guidance line that did not raise the score. Update the README's "use it with an AI agent" section.

**You do:** run the [milestone review](#milestone-review) first; merge; release.
**Done when:** the eval score is above S66; the PR is open.

---

## Phase 2: New parts

Every session in this phase uses the `add-component` skill and the checklist in spec 4.4. Prompts list only what is special.

## M27 Controls and overlays → elements 0.3.0, ui 1.3.0

### S88: Button and IconButton (60 min)

**Prompt:**

> S88. Kickoff check first (rule 9). Read spec 3.3 and 4.4. Complete `ds-button`: primary, secondary, tonal, ghost, danger; five sizes; pill; `loading` (keeps its width, stays focusable, is announced once); corners that tighten on press with a spring. It wraps a `<button>` or an `<a>`. Add `ds-icon-button`, which requires a label. New variants are also added to the React Button as new prop values, so 1.x users get them now.

**Done when:** it submits and resets a form, works as a Next.js router link, and a double click on `loading` does nothing.

### S89: Switch, Textarea, NumberStepper (60 min)

**Prompt:**

> S89. Read spec 4.1. Three enhancers wired by `ds-field`. Switch wraps a checkbox with `role="switch"`. Textarea grows with its content, with a limit. NumberStepper wraps a number input, respects min, max and step, and its buttons repeat while held.

**Done when:** all three work inside Field with label, help and error; form values are the native ones; the on state does not rely on colour alone.

### S90: Dialog (60 min)

**Prompt:**

> S90. Read spec 2.6 and 4.2. One shadow element on the native `<dialog>` with placements centre, side and bottom. Escape, click outside (can be turned off), focus goes in and returns, page scroll is locked without a jump, long content scrolls inside. Opening from a link to its id works. Nested dialogs close one at a time.

**Done when:** all of that is tested in three browsers and both apps; the name is announced on open; the sheet works with one thumb at 375 px.

### S91: Popover and Menu (60 min)

**Prompt:**

> S91. Read spec 4.2. Popover on the native `popover` attribute with anchor positioning and a fallback placed by script. Menu on top of it: arrow keys, typing a letter, Home, End, Escape, one level of submenu, checked items, a separator, a danger item.

**Done when:** it flips at every screen edge, in a scrolled container and in right-to-left; it passes with anchor positioning switched off; focus returns to the trigger.

### S92: Tooltip and Toast (60 min)

**Prompt:**

> S92. Read spec 4.2. Finish `ds-tooltip`: shows on hover and focus, stays while the pointer is on it, closes with Escape, never holds anything clickable. Toast: one region per page, a status or alert role, one optional action such as Undo, pauses on hover and focus, never steals focus, stacks to three.

**Done when:** a toast shows above an open dialog; a toast with an action waits for a keyboard user; each message is announced once.

### S93: Combobox and CommandPalette (60 min)

**Prompt:**

> S93. Read spec 2.2 and 4.1. Combobox is an enhancer: the `<input>` and the list share the page's root so the active option is announced. Filter, free text or not, an empty state, loading, several values. CommandPalette reuses the list inside a dialog, with groups and shortcuts; its input and options share one shadow root.

**Done when:** VoiceOver or NVDA announces the active option and the number of results; 1,000 options stay within the 200 ms budget.

### S94: DateField and FileInput (60 min)

**Prompt:**

> S94. Read spec 4.1. Both are enhancers on the native inputs. DateField uses the browser's own picker and adds our look, min, max and a clear error in words. FileInput adds a drop area, a list with remove, size and type messages. Do not build a calendar (spec 9).

**Done when:** both work by keyboard and by touch and submit native values; a wrong file shows which rule it broke.

### S95: Release prep (60 min)

**Prompt:**

> S95. Release prep for elements 0.3.0 and ui 1.3.0 with the Definition of Done. Fix the review's critical and serious findings. Re-run the evals with the new parts.

**You do:** the milestone review, and the [screen-reader check](release-3-runbook.md#screen-reader-check-ten-minutes) on each of the six overlays; merge; release.
**Done when:** your screen-reader notes are in `docs/evidence/`; the PR is open.

## M28 Frame and data → elements 0.4.0, ui 1.4.0

### S96: AppShell and navigation (60 min)

**Prompt:**

> S96. Kickoff check first (rule 9). Read spec 4.1. AppShell, NavItem, Breadcrumbs, Pagination: style only. One piece of markup gives a bottom bar, a rail or a side navigation from the space it has (container queries), with landmarks, a skip link and `aria-current`. DOM order is visual order in all three.

**Done when:** the same markup passes at 375, 768 and 1280 px with JavaScript off; 200% zoom loses nothing.

### S97: Table (60 min)

**Prompt:**

> S97. Read spec 4.1. An enhancer on a real `<table>`: sorting with `aria-sort`, row selection with a labelled checkbox and "select all", a sticky header and first column, number alignment, density. It sorts what is in the page or only reports the choice, so a server can sort. Wide tables scroll inside themselves with a keyboard-reachable region.

**Done when:** without JavaScript it is a readable table; 500 rows sort within the budget; a screen reader hears the sort change once.

### S98: List, Avatar, Badge, Separator, Kbd (45 min)

**Prompt:**

> S98. Five style-only parts. List has leading, text and trailing areas and works as links or buttons. Avatar falls back to initials when the image is missing. Badge has the status tones, never by colour alone.

**Done when:** the checklist is complete for each; no script is loaded for any of them.

### S99: Stat, Progress, Skeleton, EmptyState (60 min)

**Prompt:**

> S99. Stat shows a value, a label and a change; direction (up, down) and meaning (good, bad) are separate attributes, because up is not always good. Progress wraps the native `<progress>`, with a known or unknown amount. Skeleton is hidden from screen readers and holds the final size. EmptyState says what to do next.

**Done when:** swapping a skeleton for its content moves nothing on the page (measured layout shift is 0).

### S100: Accordion, Bento, Carousel (60 min)

**Prompt:**

> S100. Read spec 4.3. Accordion on `<details>`, one open or many, animated where the browser can. Bento is a grid whose cells keep their reading order. Carousel is a scroll area with snapping; buttons and a position are added when script runs; it never moves by itself.

**Done when:** all three are complete and usable with JavaScript off; find-in-page opens a closed accordion item where the browser supports it.

### S101: Sparkline and BarList (60 min)

**Prompt:**

> S101. Read spec 3.3 (chart colours). Both are drawn from real content in the page: BarList from a list with values, Sparkline from a row of numbers. Axis, label and empty states are tokens and props.

**Done when:** every value can be read without colour and by a screen reader; both print.

### S102: LineChart (60 min)

**Prompt:**

> S102. LineChart draws from the `<table>` it wraps, which stays available to screen readers and through "Show data". Up to six series, ticks that read as round numbers, a reading line that follows the pointer and the arrow keys, gaps for missing values. Not a general chart library (spec 9).

**Done when:** one to six series, one point, no points, negative and very large values all look right in light and dark; the keyboard reads every point.

### S103: Release prep and gate G2 (60 min)

**Prompt:**

> S103. Release prep for elements 0.4.0 and ui 1.4.0 with the Definition of Done. Record the size of each element and of the whole set. Write half a page for G2: what can be built now, what is still missing, what the site's analytics and T1 say people want.

**You do:** the milestone review; merge; release; decide **G2**.
**Done when:** size budgets hold; G2 is recorded.

## M29 Motion → elements 0.5.0, ui 1.5.0

### S104: Reveal and Parallax (60 min)

**Prompt:**

> S104. Kickoff check first (rule 9). Read spec 3.4 and 4.3. Create `motion.css` as its own import. Reveal and Parallax use CSS view timelines, the travel multiplier and the theme's springs.

**Done when:** content is complete in print, with reduced motion and in a browser without scroll timelines (test with support switched off); there is no scroll listener.

### S105: Scene and SceneLayer (60 min)

**Prompt:**

> S105. A Scene pins its content while the page scrolls through it; SceneLayers enter and leave at named points. It must read correctly from top to bottom with no pinning, which is also what reduced motion shows. Keyboard users and find-in-page must be able to reach every layer.

**Done when:** Tab never lands on something invisible; it works on a phone with a moving address bar.

### S106: TextReveal, NumberTicker, Marquee (60 min)

**Prompt:**

> S106. TextReveal animates lines or words while a screen reader hears one sentence. NumberTicker holds the real number in the HTML and animates a copy. Marquee has a pause button, stops on hover and focus, and is a plain list under reduced motion.

**Done when:** the accessibility tree holds one sentence, the real number and each marquee item once.

### S107: Shape, LoadingIndicator, Backdrop (60 min)

**Prompt:**

> S107. Shapes are written with the same number of points, so any shape morphs into any other with `clip-path`. LoadingIndicator cycles through them and has a status text. Backdrop gives quiet animated backgrounds that keep the contrast of the text on them.

**Done when:** every pair of shapes morphs without a jump; text on every Backdrop passes contrast at its worst moment.

### S108: PointerField, view transitions, `add-motion` (60 min)

**Prompt:**

> S108. PointerField writes the pointer position to CSS variables once per frame, so tilt, glow and magnetic effects are plain CSS. Add a helper for page and element view transitions that does nothing where they are missing. Write one worked example each for Motion and GSAP that read our springs; neither becomes a dependency. Then write the `add-motion` skill from observed failures.

**Done when:** moving the pointer causes no framework render; touch and keyboard users lose no information; the skill beats its baseline.

### S109: Performance pass and release prep (60 min)

**Prompt:**

> S109. Build one page that uses every motion part. Profile a full scroll with the CPU slowed to a mid-range phone, fix what is slow, and record before and after. Then release prep for elements 0.5.0 and ui 1.5.0 with the Definition of Done.

**You do:** the milestone review; scroll the page on a real phone; merge; release.
**Done when:** no task is longer than 50 ms during the scroll; the numbers are in `docs/evidence/`.

## M30 Assistant parts → elements 0.6.0, ui 1.6.0

### S110: Message and MessageList (60 min)

**Prompt:**

> S110. Kickoff check first (rule 9). Message has a sender, content, time, actions and states (sending, streaming, failed with retry). MessageList follows new text only while the reader is at the end, and otherwise offers "Jump to latest". Nothing here talks to a model.

**Done when:** reading older messages is never interrupted; 500 messages scroll within the budget.

### S111: PromptInput and ToolCall (60 min)

**Prompt:**

> S111. PromptInput wraps a textarea: Enter sends, Shift+Enter adds a line, it respects input methods that use Enter (Japanese, Chinese), becomes Stop while streaming, and holds attachments. ToolCall shows waiting, running, done, failed and **needs your approval**. The last one must stand out from progress without relying on colour.

**Done when:** five people, or you at arm's length, can point to the step that needs a decision; composing with an input method never sends early.

### S112: Release prep (45 min)

**Prompt:**

> S112. Release prep for elements 0.6.0 and ui 1.6.0 with the Definition of Done.

**You do:** the milestone review; listen to a streamed answer with a screen reader; merge; release.
**Done when:** streamed text is announced once, when complete.

---

## Phase 3: Move and prove

## M31 Port the existing 25 → elements 0.7.0, ui 2.0.0-rc.1

**You do first:** cut the branch `ui-1.x` from the tag of the last 1.x release and push it ([runbook](release-3-runbook.md#the-ui-1x-branch-from-s113)).

Every session here has the same shape. The prompt for each is:

> S<n>. Read spec 2.2, 2.4 and 2.7 and the provenance docs of the components in this session. For each component: take screenshots and computed styles of today's version first; build the element; put it behind the same React name, props and exports; run the **unchanged** old tests. A test may change only if it checked a detail that `versioning.md` calls private; list each in the PR. A public behaviour that cannot be kept is a 2.0.0 change: record it in `docs/migration-1-to-2.md`, never hide it. Delete the old implementation and its Tailwind classes in the same PR. Then: <what is special below>.

| Session  | Components                                                              | What is special                                                                                                                                                                                             | Done when                                                                         |
| -------- | ----------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| **S113** | Text, Heading, Container, Grid, Stack, Cluster, Section, Split, Sidebar | Kickoff check first (rule 9). Style only; agree the screenshot tolerance before starting. Keep D-034 refs and D-099 for Grid. A wrapper element must not break `col-span` or a flex parent                  | Computed styles match; screenshots are within the tolerance                       |
| **S114** | Button, Link, Card, Banner                                              | Button takes over from S88 and S81. `asChild` and router links must still work. Banner video keeps its pause button                                                                                         | Next.js `Link` still navigates without a reload                                   |
| **S115** | Label, Field, Fieldset, Input                                           | Takes over from S80. Keep D-097 (the Field's id wins) and `useFieldContext`                                                                                                                                 | Forms behave the same in both apps                                                |
| **S116** | Checkbox, RadioGroup, RadioCard                                         | Native inputs replace Radix. Arrow keys, the mixed state, names and form values stay                                                                                                                        | Submitted form data is identical to 1.x                                           |
| **S117** | Select                                                                  | The hardest one; nothing else in this session. A real `<select>` holds the value and is what works without JavaScript; the list reuses Popover and Menu. Typing a letter, long lists, groups, right-to-left | The old tests pass in three browsers; a phone shows a usable list                 |
| **S118** | Slider, Tabs, ToggleGroup                                               | Slider wraps `<input type="range">`; two thumbs if 1.x has them. Tabs without JavaScript show every panel with its heading                                                                                  | Old tests pass; `aria-valuetext` works                                            |
| **S119** | AlertDialog, ThemeScope, DirectionProvider, ScopedPortal                | AlertDialog reuses Dialog and cannot be dismissed by clicking outside. `ScopedPortal` and `usePortalContainer` are public: keep them working or deprecate them by the rules in `versioning.md`              | No component needs a portal                                                       |
| **S120** | Release prep, gate **G3**                                               | Codemod and migration guide draft. Tailwind becomes an optional bridge file. elements 0.7.0, ui 2.0.0-rc.1 under the npm tag `next`. Full Definition of Done                                                | All old tests pass; `rg "@radix-ui" packages/*/src` finds nothing; G3 is recorded |

**You do:** the milestone review before S120; merge; release elements, then ui.

## M32 Templates → elements 0.8.0

Every template session starts with: a written visual idea (one paragraph, what makes it memorable, which theme) shown to the maintainer before any code. Templates are plain HTML with elements, pass `check`, and get their own entry in the command line.

### S121: Showcase app and landing template (60 min)

**Prompt:**

> S121. Kickoff check first (rule 9). Read spec 6. Create the app that renders, checks and screenshots every template in CI. Then the landing template: hero, proof, features, pricing, questions, closing action. No invented customers or numbers.

**Done when:** CI renders the template in 5 themes × 2 modes; it is complete with JavaScript off.

### S122: Story template (60 min)

**Prompt:**

> S122. Read spec 4.3. One idea, one pinned scene, the rest quiet. Use the `add-motion` skill as a consumer would and note where it did not help.

**Done when:** Lighthouse performance is 90 or more on mobile; with reduced motion it is a good article.

### S123: Shop template (60 min)

**Prompt:**

> S123. Product list with filters, product page, cart in a side sheet, checkout. Adding shows a toast with Undo. Errors are written in words next to the field.

**Done when:** one test filters, adds, undoes, changes the quantity and checks out, by keyboard only.

### S124: Dashboard template (60 min)

**Prompt:**

> S124. AppShell, stats, a chart, a table with selection and a row menu, the command palette. Every view has its loading, empty and error state.

**Done when:** usable at 375 px and in compact density; no layout shift while loading.

### S125: Article and settings templates (60 min)

**Prompt:**

> S125. Article: comfortable line length, contents list, code, figures, notes, print. Settings: sections, unsaved changes, a danger zone with a confirm step.

**Done when:** no new component was needed, or the gap is written down; the article prints well.

### S126: Assistant template (60 min)

**Prompt:**

> S126. A chat with a fake, local stream: messages, a running step, a step that needs approval, a failure with retry, stop. No model, no key, no network.

**Done when:** approve, reject, stop and retry work by keyboard and are announced.

### S127: Dashboard in React, wrapper proof, release prep (60 min)

**Prompt:**

> S127. Rebuild the dashboard in React from the HTML template, using only `show` and the docs. Every place you had to guess is a documentation bug: fix it. Then repeat the proof of S75 with today's elements: a throwaway Vue and Angular wrapper for Button, Field, Table and Dialog, following spec 2.9 only. Correct the recipe where it was wrong; do not ship the wrappers. Then release prep for elements 0.8.0 with the Definition of Done.

**You do:** the milestone review; merge; release.
**Done when:** screenshots of the HTML and React dashboards match within the tolerance and one test file passes on both; both throwaway wrappers worked without a change to the elements.

## M33 Site and Builder

Site sessions follow the Release 2 rules: plain words in Guided, the value grammar for anything untrusted, neutral chrome.

### S128: Site on the release candidate, new home (60 min)

**You do first:** elements 0.8.0 and ui 2.0.0-rc.1 are on npm.

**Prompt:**

> S128. Kickoff check first (rule 9). Pin the site to ui 2.0.0-rc.1 by following our own migration guide; every gap in the guide is a bug to fix. The home page shows the templates live, in the theme and mode the visitor picks. Keep the Builder as the primary action.

**Done when:** site e2e is green; the first screen shows what the system can make; first-load script is not larger than on 1.x, or the reason is recorded.

### S129: Gallery index (60 min)

**Prompt:**

> S129. One index of every component, built from the manifest, with search in plain words (the same matching as `find`), filters by group and a small live sample each.

**Done when:** the count comes from the manifest; a test fails when a component has no entry. In 1.0.0 four components had no page.

### S130 and S131: Component pages (60 min each)

**Prompt:**

> S130 (S131). One page per component, generated from the manifest plus its guidance: live example, code in React and HTML, attributes, events, keyboard, do and don't. The code shown is the code that runs. S130 builds the page and the first group; S131 does the rest.

**Done when:** every component has a page; axe is clean in every theme and mode.

### S132: Builder, dark mode (60 min)

**Prompt:**

> S132. Read builder-spec 4.4, 4.5 and 5.2. Fill the reserved `mode` slot: a light and dark switch in the preview, a dark palette derived from the person's choices, and Check and "Fix it for me" per mode. Old projects and links still open.

**Done when:** a brand colour that fails only in dark is explained and fixed without changing light.

### S133: Builder, motion, density, flagship (60 min)

**Prompt:**

> S133. Add motion character, density and the flagship look as picture choices with words anyone understands, and extend the state version with a migration.

**Done when:** the plain-words test passes; a Release 2 link opens unchanged.

### S134: Builder exports (60 min)

**Prompt:**

> S134. "Use it" asks "What are you building with?" (React, or anything else) and gives the theme, the install steps and the agent files for that choice. The exported theme passes `check` and the contrast matrix.

**You do:** deploy; run the production checks.
**Done when:** an agent with only the exported files builds a page in the right look, once in React and once in plain HTML.

## M34 Release 2.0.0

### S135: Remove Radix and the Tailwind requirement (60 min)

**Prompt:**

> S135. Remove the Radix packages, `class-variance-authority`, `clsx`, `tailwind-merge` and the Tailwind peer from `packages/ui`. Keep the Tailwind bridge as an optional file. Finish the codemod and `docs/migration-1-to-2.md`. Upgrade a sample 1.x app with only the guide and the codemod, and time it.

**Done when:** `ui` has at most 3 runtime dependencies; the sample app upgraded by the guide alone.

### S136: Independent review (60 min, review only)

**Prompt:**

> S136. Review only, no fixes, in a fresh session. Review the three packages, the templates, the site and the docs against the spec, `versioning.md`, WCAG 2.2 AA and the measures in spec 1. Write the register to `docs/audits/<date>-release-3-review.md`.

**You do:** T2 in the same week: six people, two per audience, with the usability kit. Findings in `docs/research/<date>-t2.md`.
**Done when:** the register exists and every finding has evidence.

### S137 and S138: Fixes, gate G4 (60 min each)

**Prompt:**

> S137 (S138). Fix the critical and serious findings of the S136 register and T2, most severe first, each with a test where one is possible. If any remain after S138, add an `S138b`; do not release.

**Done when:** G4: none is open.

### S139: Release and retrospective (60 min)

**Prompt:**

> S139. Release prep for tokens 1.0.0, elements 1.0.0 and ui 2.0.0: CHANGELOG, READMEs, `versioning.md` extended to elements (tags, attributes, events, slots, parts and variables are public), the full Definition of Done, the measures of spec 1 filled in with today's real numbers. Write the retrospective and what Release 4 should start from.

**You do:** merge; release tokens, elements, ui; move the npm tag `next` back; deploy the site; run the production checks.
**Done when:** the three packages are on npm and the live site runs on them.

---

## Parked

From Release 2's later list: the Studio rebuild, any Google Font, the teaching aids. From this plan: everything in spec 9, and the Vue and Angular wrapper packages until someone needs one (spec 2.9).
