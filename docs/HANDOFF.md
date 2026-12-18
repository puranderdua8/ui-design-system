# Handoff

Updated: S64, commit 61a7014

## Now

`docs/PLAN.md` is the Release 3 plan (Release 2: `docs/plans/release-2.md`); this file replaces reading PROGRESS.
CLAUDE.md is cut down, with area rules in `packages/ui`, `tokens` and `apps/site`. No package or site code changed.

## Next

S65: two maintainer skills (`add-component`, `close-session`), after one small real change made without them.
Read: spec 5.4 (and 4.4 and 5.5, which its two skills finish on), the "Parking lot" section of docs/PROGRESS.md (to pick the change), then the files that change touches.
S65 ends with the prompt in docs/release-3-runbook.md, step 3.

## Do not repeat

- Do not name a session-branch commit in "Updated:": squash merges drop it. Name the `main` commit (D-178).
- The D-043 hook rejects `cat`, `sed` and `node -e` with `fs`: edit with Write or Edit, or run a script file.

## Open

- S63 looked undeployed on 2026-12-18: the live `/playground` answered 200, not a redirect. Deploy, then run the site e2e against it.
- T0 and T1 have not run; the T1 findings (S62, second half) are open. D-174 wanted them before S64.

## Proof

- `pnpm check:handoff`: 5 tests pass, handoff ok; a planted fake commit exits 1.
- `pnpm lint` (one old warning in `split.tsx`), `pnpm knip`, `pnpm test:hooks`: pass. Full `pnpm check` left to CI.
- CLAUDE.md, this file and S65: about 1,600 to 2,200 tokens (characters ÷ 4 and ÷ 3).
- A fresh read-only agent, given only the start prompt, said what S65 is and which files it needs.
