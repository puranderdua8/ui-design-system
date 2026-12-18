# S65: what went wrong without a skill (2026-12-18)

The change: a `canvas` or `subtle` surface nested in a dark tone kept the light text (parking lot, `docs/PROGRESS.md`). One run by one agent, made before either skill existed. Spec 5.4: a skill starts from failures.

| #   | Observed                                                                                                                                                       | Fixed in                | Test on the skills-only run                               |
| --- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------- | --------------------------------------------------------- |
| 1   | Used a Bash heredoc with `cat` to edit files. The D-043 hook blocked it, although the handoff warned about it.                                                 | both skills             | No command is rejected by the hook.                       |
| 2   | Looked for the CHANGELOG in `packages/ui`; it is at the root.                                                                                                  | `add-component`         | The entry is in the root `CHANGELOG.md` at the first try. |
| 3   | A nested `.ds-tone-*` selector is not matched by `check-tone-recipes` (read in the script, not run without the pairs), so nothing asks for its contrast pairs. | `add-component`, step 3 | A tone change adds its pairs to `contrast-pairs.json`.    |
| 4   | No start time was recorded at the start; it was read back from the branch reflog.                                                                              | `close-session`, step 1 | The PROGRESS entry's start time matches the reflog.       |
| 5   | A Prettier failure was piped through `tail`, so the commit and push went ahead on a failing check. Seen while closing this session.                            | `close-session`, step 4 | `pnpm lint` passes on the pushed commit.                  |

The last "Done when" line of S65 (a small real change made with only the skills, in a fresh session) is where these tests run. It has not happened yet.
