# Release 3 runbook: how to execute the plan

For the maintainer. It says what to do, in order, from today to `ui` 2.0.0. The [plan](PLAN.md) holds the prompt for every session; the [spec](release-3-spec.md) holds the design.

## The short version

1. Finish Release 2 (S61, T1, S62, S63).
2. Switch over (S64).
3. Repeat 75 times: open a fresh session, paste the start prompt, answer its plan, look at the result, close, merge.
4. At the end of each milestone: a review in a fresh session, then a release.
5. Decide four gates: G1 (S75), G2 (S103), G3 (S120), G4 (S138).

## Step 1: Finish Release 2

Do these in order. The prompts are in [`plans/release-2.md`](plans/release-2.md).

1. **S61 now.** It fixes B01, B02 and B06 from the [review register](audits/2026-11-18-builder-review.md). It does not need T1. B06 is in the published package: text typed into a field on an inverse or brand Section is white on white. Release it as **1.0.1** straight after the merge, and let S62 pin the site to it.
2. **Deploy, then T1:** six people on the unlinked `/build` with the [test kit](research/usability-test-kit.md). T0 has not been run; if you skip it, use T1 to also note the words people misread.
3. **S62:** the T1 findings and what is left of the register.
4. **S63:** launch. Deploy and run `pnpm smoke:prod`.

## Step 2: Switch over, before S64

- [ ] S63 is merged, deployed, and production e2e is green.
- [ ] No open pull request except Dependabot's, and `main` is green.
- [ ] D-165 to D-174 still say what you want. Change them in a small PR first if not.
- [ ] You have a Claude Code session in an up-to-date clone: `git switch main && git pull --ff-only && pnpm install`.

Start S64 with this prompt, because the new files have not moved into place yet:

> Read CLAUDE.md and the "Current state" part of docs/PROGRESS.md, then docs/PLAN-release-3.md down to the end of "S64". Do only S64. Show me a short plan before editing, then implement. Stop when the "Done when" checks pass.

After S64, `docs/PLAN.md` is the Release 3 plan and `docs/HANDOFF.md` replaces reading PROGRESS.

## Step 3: The loop for one session

| #   | You do                                                                                                                                      | Time         |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------- | ------------ |
| 1   | Read the session in the plan. Do its "You do first", if it has one                                                                          | 2 min        |
| 2   | `git switch main && git pull --ff-only && pnpm install`, then open a **fresh** Claude Code session                                          | 2 min        |
| 3   | Paste the start prompt with the session number                                                                                              | 1 min        |
| 4   | Read the short plan it shows. Check three things: only this session's task, the right kind of element, no new dependency you did not expect | 5 min        |
| 5   | Let it work. Answer questions; do not add tasks. A new idea goes to the parking lot                                                         | up to 60 min |
| 6   | Ask for the "Done when" checks with their output. A check that "should pass" has not passed                                                 | 2 min        |
| 7   | Look at the screenshots, or open it yourself, light and dark                                                                                | 5 min        |
| 8   | `/close-session` (from S66). It writes the handoff and opens the PR                                                                         | 2 min        |
| 9   | Wait for green CI, read the diff's public surface (exports, attributes, CHANGELOG), merge                                                   | 5 min        |

**Start prompt** (from S65):

> Read CLAUDE.md and docs/HANDOFF.md, then only the "S<n>" section of docs/PLAN.md and the spec sections it names. Do only that session's task. Show me a short plan before editing, then implement. Stop when the "Done when" checks pass.

**End of S65,** before the skill exists:

> Run the Done-when checks, rewrite docs/HANDOFF.md, add a short PROGRESS entry (with start and end time) and any new decision, commit as "S65: …", push the branch and open the PR.

**Never** continue yesterday's session for today's task. The handoff carries what matters; the old conversation carries what went wrong.

## Step 4: End of a milestone

1. Run the **milestone review** prompt ([plan](PLAN.md#milestone-review)) in a fresh session, before the release-prep session.
2. Run the release-prep session. It fixes critical and serious findings first. If there are more than it can fix, add an `S<n>b`.
3. Merge, then release (below).
4. Deploy the site if it changed, and run `pnpm smoke:prod`.

## Releasing

Until S76, follow [`releasing.md`](releasing.md) as it is: one package, tag `v<version>`.

From S81 there are three packages. Release only those whose version changed, **in this order**, and wait for each to appear on npm before tagging the next, because each depends on the one before:

```bash
git switch main && git pull --ff-only
git tag tokens-v0.1.0   && git push origin tokens-v0.1.0     # approve npm-publish, then:
npm view @puranderdua/tokens version
git tag elements-v0.1.0 && git push origin elements-v0.1.0   # approve, then:
npm view @puranderdua/elements version
git tag v1.2.0          && git push origin v1.2.0            # this is ui
npm view @puranderdua/ui version
```

While `tokens` and `elements` are 0.x, `elements` and `ui` depend on them at an **exact** version, because a 0.x minor may break.

**Release candidates.** `2.0.0-rc.1` publishes under the npm tag `next`, so `npm install @puranderdua/ui` still gives 1.x. Check with `npm dist-tag ls @puranderdua/ui`.

**A bad release.** npm versions cannot be reused. Deprecate it (`npm deprecate @puranderdua/ui@x.y.z "reason; use x.y.z+1"`) and release a fixed patch.

### New npm packages (once, at S76 and S81)

npm lets you add a trusted publisher only to a package that already exists, so each new package needs one manual publish.

**1. Before S76: create the two names.** In an empty folder, for `tokens` and then `elements`:

```bash
npm login
npm init -y
npm pkg set name=@puranderdua/tokens version=0.0.0 description="Placeholder. Real releases start at 0.1.0." license=MIT
npm publish --access public
```

**2. On the day of the S81 release, not earlier:** for each package, npmjs.com → the package → Settings → Trusted Publisher → GitHub Actions, with the same four values as in [`releasing.md`](releasing.md#2-npm-trusted-publisher). Two reports from this autumn say that a new trusted publisher has to be allowed to run `npm publish`, and that it [expires unless its first publish succeeds within two days](https://varstatt.com/jurij/p/npm-trusted-publishing-from-github-actions). Check npm's own page when you get there.

**3. GitHub:** Settings → Environments → `npm-publish` → add the tag rules `tokens-v*` and `elements-v*` beside `v*`.

**4. After the first real release:** set "Require two-factor authentication and disallow tokens" on both packages, log out with `npm logout`, and deprecate the 0.0.0 placeholders.

### The ui-1.x branch (from S113)

From S113, `main` holds the 2.0.0 work. Before starting it, cut the branch that carries fixes for 1.x from the last 1.x tag:

```bash
git switch -c ui-1.x v1.6.0     # the last 1.x release
git push -u origin ui-1.x
```

A 1.x fix is made on `main` if the code still exists there, and cherry-picked; otherwise directly on a branch from `ui-1.x`. Tag it from `ui-1.x`. Stop maintaining it one minor after 2.0.0, and say so in the CHANGELOG. The old fix must go to npm as `latest` only while 2.0.0 is not out.

## The four gates

Each gate is your decision. The session brings evidence and a recommendation; you write the decision as a D-entry.

### G1, at S75: are web components the way?

Say **go** when all six questions have a yes, or a "no" with a fix you accept. Two are worth stopping for: forms that do not submit, and labels or errors a screen reader does not read. The throwaway Vue and Angular wrappers are evidence, not products: the question is whether they could be written without changing the elements.

Say **no-go** otherwise. Then: keep M24, use `.module.css` for the React components, and have one session rewrite M25 and M27 to M31 before anything else.

### G2, at S103: continue or stop?

Stopping here is a success, not a failure: websites, shops and dashboards are covered. Continue only if you can name who needs motion, assistant parts or other frameworks.

### G3, at S120: is the port equal?

Every old test passes, or the difference is in the migration guide. A component that is not equal stays on Radix in the candidate and gets its own session.

### G4, at S138: may it ship?

No open critical or serious finding. Minor ones may ship if each has a row in the register.

## Your part, milestone by milestone

| Milestone | Besides merging and releasing                                                                            |
| --------- | -------------------------------------------------------------------------------------------------------- |
| M23       | Agree how much usage the 36 baseline runs may spend (S66)                                                |
| M24       | Name the flagship theme and approve its idea before it is built (S73)                                    |
| M25       | Create the npm names before S76; screen-reader part of S75; **G1**; trusted publishers on the day of S81 |
| M26       | Read the guidance lines of five components (S82); agree the eval runs (S86)                              |
| M27       | Screen-reader check on six overlays (S95)                                                                |
| M28       | **G2** (S103)                                                                                            |
| M29       | Scroll the test page on a real phone (S109)                                                              |
| M30       | Listen to a streamed answer with a screen reader (S112)                                                  |
| M31       | Cut `ui-1.x` before S113; agree the screenshot tolerance (S113); **G3** (S120)                           |
| M32       | Approve the visual idea of each template before it is built (S121 to S126)                               |
| M33       | Deploy the site and run the production checks (S134)                                                     |
| M34       | T2 with six people (S136); **G4** (S138); the final releases (S139)                                      |

### Screen-reader check (ten minutes)

On a Mac: VoiceOver (Cmd+F5) with Safari. On Windows: NVDA with Firefox or Chrome. The existing [script](evidence/screen-reader-script-2026-11-14.md) covers the 1.0.0 components. For each new part:

1. Tab to it. Is its name read, and what it is?
2. Use it with the keyboard only. Is each change read once, not twice and not never?
3. For a field: is the help text read, and the error when it appears?
4. For an overlay: is its name read on opening, can you leave with Escape, and are you back where you started?

Write what you heard, not what you expected, in `docs/evidence/<date>-screen-reader.md`.

## When something goes wrong

| What you see                                           | What to do                                                                                                                                          |
| ------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| The session is at 60 minutes and not done              | Stop. Remaining work goes to the handoff's "Next", commit, fresh session with the same number                                                       |
| It is fixing the same failure for the third time       | Stop. Ask for a written list of what was tried and why each failed, put it under "Do not repeat", start fresh                                       |
| It proposes to loosen a test or skip a check           | No. Either the test is wrong, which needs a reason in DECISIONS, or the code is                                                                     |
| A later prompt no longer fits what was built           | Expected. Edit the plan in the milestone's first session (rule 9), not in the middle of another task                                                |
| React error 418, or props missing in the server's HTML | Spec 2.6, rules 1 to 4, in that order                                                                                                               |
| An element shows nothing in Safari only                | Spec 2.5: the npm build must not contain `with { type: "css" }`; the script-tag page needs the polyfill snippet                                     |
| Styles do not reach inside an element                  | Spec 2.4: utility classes stop at the shadow root. Use a `--ds-*` variable or a `::part()`                                                          |
| `pnpm install` cannot find the version just published  | pnpm waits before it accepts new versions. Add the exact version to `minimumReleaseAgeExclude` in `pnpm-workspace.yaml`, as was done for `ui` 1.0.0 |
| CI is green but the live site is old                   | Deploys are manual (D-094). Redeploy, then `pnpm smoke:prod`                                                                                        |
| Lit releases a new version of a server package         | Its own PR. Merge only if the server-rendering suite passes                                                                                         |
| You want to stop for some weeks                        | Stop at a milestone's end, after its release. The handoff is all you need to come back                                                              |

## Adding Vue or Angular later

Nothing to do until someone needs it. Then follow [spec 2.9](release-3-spec.md#29-the-line-between-core-and-wrapper): one generator template, one consumer app, one new package with its own [npm setup](#new-npm-packages-once-at-s76-and-s81). Plan it as its own small milestone.

## Keeping track

- **Where am I?** `docs/HANDOFF.md`.
- **What is done?** The session table in `docs/PROGRESS.md`; S64 adds the Release 3 rows.
- **Why is it like this?** The index at the top of `docs/DECISIONS.md`.
- **What is broken?** The newest register in `docs/audits/`.
- **Is it getting better?** The measures in [spec 1](release-3-spec.md#1-outcome), filled in again at every release.
