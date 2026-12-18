# S65: what went wrong without a skill (2026-12-18)

The change: a `canvas` or `subtle` surface nested in a dark tone kept the light text (parking lot, `docs/PROGRESS.md`). One run by one agent, made before either skill existed. Spec 5.4: a skill starts from failures.

| #   | Observed                                                                                                                                                       | Fixed in                | Test on the skills-only run                               |
| --- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------- | --------------------------------------------------------- |
| 1   | Used a Bash heredoc with `cat` to edit files. The D-043 hook blocked it, although the handoff warned about it.                                                 | both skills             | No command is rejected by the hook.                       |
| 2   | Looked for the CHANGELOG in `packages/ui`; it is at the root.                                                                                                  | `add-component`         | The entry is in the root `CHANGELOG.md` at the first try. |
| 3   | A nested `.ds-tone-*` selector is not matched by `check-tone-recipes` (read in the script, not run without the pairs), so nothing asks for its contrast pairs. | `add-component`, step 3 | A tone change adds its pairs to `contrast-pairs.json`.    |
| 4   | No start time was recorded at the start; it was read back from the branch reflog.                                                                              | `close-session`, step 1 | The PROGRESS entry's start time matches the reflog.       |
| 5   | A Prettier failure was piped through `tail`, so the commit and push went ahead on a failing check. Seen while closing this session.                            | `close-session`, step 4 | `pnpm lint` passes on the pushed commit.                  |

## Skills-only run (2026-12-18, puranderdua8/ui-design-system#113)

The change: one broken link in `docs/plans/release-1.md`. No parking-lot item needed a change under `packages/ui`, so `add-component` was loaded but its steps did not run.

| #   | Result        | Evidence                                                                                                                                                                                                                                    |
| --- | ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | **Failed**    | The hook rejected two commands: one holding `cat` (after `add-component` was loaded) and one holding `echo >` (after `close-session` was loaded). Both skills' line now names `echo >` and chained commands. The new line has not been run. |
| 2   | Not exercised | A docs link fix takes no CHANGELOG entry.                                                                                                                                                                                                   |
| 3   | Not exercised | No tone or colour change.                                                                                                                                                                                                                   |
| 4   | Passed        | PROGRESS says 17:53; the reflog shows the branch created at 17:53:01.                                                                                                                                                                       |
| 5   | Passed        | `pnpm lint`: 0 errors, run unpiped and chained to the commit.                                                                                                                                                                               |

Also seen: the session had no Grep or Glob tool, which `add-component` assumed; its line now allows `rg`.
