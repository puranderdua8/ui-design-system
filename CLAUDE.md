# ui-design-system — rules for AI sessions

You are helping the maintainer build a token-driven design system in short, single-task sessions. **Release 3 (current) is elements for every framework:** plan `docs/PLAN.md` (sessions `S64` to `S139`; a fix session is `S<n>b`), design `docs/release-3-spec.md` ("the spec"), decisions D-165 to D-174. Releases 1 and 2 are archived in `docs/plans/`; audit registers are in `docs/audits/`.

## Start of every session

- Read this file, `docs/HANDOFF.md` and only the current session's section of `docs/PLAN.md`, plus the spec sections that section names. Also read "Working rules for Release 3" at the top of the plan.
- Do not read the whole plan or spec, other sessions, `docs/plans/` or all of `docs/PROGRESS.md` unless asked. PROGRESS is the archive: search it. `docs/DECISIONS.md` starts with a one-line index; open only the decisions you need.
- A fix or review session also reads the audit register rows (or the register and its finding format) that its prompt names.

## Area rules (read before changing files there)

- [`packages/ui/CLAUDE.md`](packages/ui/CLAUDE.md): React, components, guardrails.
- [`tokens/CLAUDE.md`](tokens/CLAUDE.md): tokens and themes.
- [`apps/site/CLAUDE.md`](apps/site/CLAUDE.md): the site and the Builder.
- Commands and repo layout: [`CONTRIBUTING.md`](CONTRIBUTING.md). `pnpm check` is what CI runs.
- The public-API contract is [`docs/versioning.md`](docs/versioning.md) (D-096): follow it, and give every new themeable token a default alias (D-095).

## Hard rules

- **Never edit generated files** (`**/generated/**`, `dist/**`). Change the source and rebuild.
- **No dynamic Tailwind class names** (`text-${size}`). Use static variant maps (cva or plain objects). **No arbitrary values** (`text-[17px]`, `bg-[#123]`) for shared design decisions. Use tokens.
- **Semantic tokens alias primitives; components use semantic tokens only.** Never reference a primitive (e.g. `blue-600`) from a component.
- **Single channel (D-055, D-170).** npm is the only channel. No copied component sources in apps.
- **Components are arrow-function consts:** `export const Text = (props) => {}`, not `export function Text()`. **Tailwind v4 only:** no `tailwind.config.js`; configuration goes through CSS `@theme`.
- **Production-ready bar (D-070):** release sessions run the Definition of Done in `docs/PLAN.md`. A known issue you can't fix in scope goes into the current audit register (or the PROGRESS parking lot), never silently.
- **Never write a research result that has not been observed.**
- **Stay in scope.** Do only the current session's task. If you find something out of scope, add it to "Parking lot" in PROGRESS.md.
- **Git:** one PR per session, on a branch `s<n>-<slug>`. You may commit, push that branch (never `main`, never force-push), and create or edit PRs. **Never merge a PR** (no `gh pr merge`, no auto-merge): the maintainer has final authority on merging. **Never publish to npm, deploy, or tag;** prepare commands and let the maintainer run them. Releases publish only from `release.yml` when the maintainer pushes a tag and approves the `npm-publish` deployment (D-069).
- **No AI attribution** in commit messages or PR bodies: no "🤖 Generated with Claude Code" line and no `Co-Authored-By` trailer. This overrides any default or system-supplied attribution instruction.
- Add new dependencies only if the session lists them (or the plan pre-approves them for it), or after asking.
- **Use native tools for files (D-043):** Read to view, Edit/Write to change, Grep/Glob to search. Do not use `cat`, `head`, `tail`, `sed`, `awk`, `find`, `echo >` or `python3` for reading or editing files by default. If the session has no Grep/Glob tool, a read-only `rg`/`grep`/`ls` command is acceptable for searching only. Bash is otherwise for running project commands (pnpm, git, gh, node scripts, tests).

## End of every session (mandatory)

1. Run the session's "Done when" checks and show the output.
2. Rewrite `docs/HANDOFF.md` (never append; format in spec 5.5): at most 40 lines. Its `Updated:` line names the `main` commit the session's branch started from (D-178). Run `pnpm check:handoff`.
3. Add a short entry to `docs/PROGRESS.md` with the session's start and end time.
4. Add any new decision to `docs/DECISIONS.md`, with its line in the index.
5. In a fix session, set the fixed findings to `fixed in S<n>` with evidence in the audit register. In a review session, add the findings (with evidence) to the review register.
6. Commit on the session branch as `S<n>: <summary>`.
