## General rules

- Do not preserve backward compatibility
- Choose the simplest implementation that fully meets the current requirements
- Prefer established, well-maintained libraries over custom implementations
- Run binaries with `pnpm exec <bin>`, one-off tools with `pnpm dlx <pkg>@<version>`; never `npx` (denied)
- Always ask clarifying questions before writing any code if requirements are ambiguous
- Only add code comments if they are absolutely necessary, cannot be replaced by tests and stand the test of time
- Match the subagent model to the task: `haiku` for low effort tasks, `sonnet` for implementation-heavy work, `opus` for deep reasoning (review, design, hard debugging)

## Agent skills

### Issue tracker

Issues are tracked in GitHub Issues for `paulgalow/vorchard`, via the `gh` CLI. See `docs/agents/issue-tracker.md`.

### Triage labels

Uses the five default labels: `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: one `GLOSSARY.md` and `docs/adr/` at the repo root. See `docs/agents/domain.md`.
