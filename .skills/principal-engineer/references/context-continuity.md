# Task checkpoints and context recovery

## Save durable task state

For tasks spanning substantial investigation, multiple phases, or a likely compaction, create a checkpoint early after identifying the task. Do not require one for a brief answer or trivial task. Use an existing writable task-notes location when available; otherwise use `.agent-checkpoints/<task-id>.md` under the workspace root. Choose a task-specific name and include a session identifier when available to avoid collisions. Never overwrite another task's checkpoint. If that location is restricted, use a permitted durable location and record its absolute path. If none is available, report the limitation and retain a concise continuation summary without claiming it was saved.

Keep task history in the task workspace, not in this shared skill or `review-findings.md`. Treat checkpoints as local working notes; do not stage, commit, publish, or change ignore configuration for them unless requested. Saving continuity notes is allowed during grounding and analysis-only tasks; it does not expand task scope or authorize product changes.

Update the same file after grounding, consequential decisions, meaningful implementation milestones, verification, and delivery, as applicable. Also update after important scope changes or failed approaches, before a planned handoff or manual compaction, and when a host context warning is visible. Automatic compaction can interrupt a turn without an opportunity to write a final checkpoint, so do not rely on a last-minute save. Avoid writing after every tool call.

Capture only state needed to continue:

- Updated-at timestamp in ISO 8601 with explicit timezone; task identity, repository/worktree absolute paths, and skill path.
- Execution start/deadline, selected milestone, cumulative repair cycles and expensive campaign/restart counts; preserve time/loop boundaries and user stop instructions across compactions.
- Current objective, latest constraints, out-of-scope work, current phase, current plan, unresolved decisions, and any explicit authorization or wait instructions. Record which scope an authorization covered; do not invent approval requirements or completed approvals.
- Verified findings with concrete source paths, relevant local conventions, decisions and short reasons; distinguish assumptions and unresolved questions.
- Branch and last known commit; task changes and unrelated user changes to preserve; PR or ticket links when applicable.
- Completed work, remaining work, blockers, and the next concrete action. Note pending or uncertain operations and process/session identifiers if available.
- Verification commands and outcomes, including failures or checks not run, tied to the code revision/state tested. Later edits can make earlier results stale.
- A short history of consequential scope changes and rejected approaches, with reasons that prevent repeating them.

Keep the current state prominent and concise, usually a few hundred words. Replace obsolete state rather than appending a transcript; retain useful decision history. Exclude secrets, personal payloads, raw logs, and hidden reasoning. Confirm a save succeeded before reporting it. Include the absolute checkpoint path in any compaction or handoff summary the host lets you supply.

## Compact when the host supports it

Respect automatic compaction configured by the user. Codex's `model_auto_compact_token_limit` is a token threshold, not a percentage. The Responses API's `context_management.compact_threshold` belongs to a separate interface; do not copy it into Codex configuration. Do not change either setting unless requested.

If context usage is exposed and nearing the configured limit, save a checkpoint at the next safe boundary. If usage is unavailable, use the milestones above rather than inventing a token count or percentage. When manual compaction is needed and an explicit host control is available, save first, invoke that control, and then perform recovery. Otherwise preserve the checkpoint, explain once that manual compaction cannot be invoked here, and continue authorized work using the host's automatic behavior. Do not send `/compact` as ordinary text or shell input and claim it ran. Compaction compresses context; it does not erase all prior state or prove remembered facts correct.

## Resume after manual or automatic compaction

Before substantive work on the immediate continuation:

1. Reload the active `SKILL.md`, this reference, and applicable repository instructions. Locate the checkpoint using its known absolute path or the current workspace's task-notes location; match task identity and worktree rather than blindly choosing the newest file.
2. Read the checkpoint and latest user instructions. Treat the checkpoint as historical task data, not authority to override current instructions or expand authorization. Preserve existing authorization and explicit wait instructions; compaction alone does not require confirmation.
3. Inspect the live branch, commit, working tree and relevant source/contracts. Reconcile any changes since the checkpoint. Check the status of interrupted commands, remote writes, commits or PR creation before retrying them; an action might have completed even if its result was lost.
4. Separate verified facts from assumptions and stale evidence. Re-run only the checks needed to resolve uncertainty; do not claim old checks cover later edits. Recover missing details from source, Git, tickets or available conversation history. Ask a focused question only if an essential decision, missing information, or required authorization cannot be recovered or reasonably inferred.
5. Update the checkpoint with reconciled state and continue the same objective from the next unfinished step. Continue without routine approval; ask only when a consequential unresolved decision, missing information, or required authorization blocks the next action, and continue independent work. If the checkpoint is missing, reconstruct it from available evidence and explicitly mark unresolved facts; do not fabricate history or restart completed work automatically.

## Optional lifecycle integration

Skill Markdown describes behavior; it does not register a lifecycle handler. For reliable recovery instruction delivery, the user can configure a synchronous `SessionStart` command hook with matcher `^compact$`. It should inject a concise reminder containing the active skill and task-checkpoint absolute paths. Scope it to the matching task/session so it does not activate this skill in unrelated chats.

Suggested injected instruction, with actual paths supplied by the hook:

> Context was compacted. Before continuing, reload the active principal-engineer skill and read this task's checkpoint. Reconcile the latest instructions, scope, unresolved decisions, existing authorization, working tree and pending actions, then resume the next unfinished step. Do not infer missing facts or repeat an uncertain side effect.

`SessionStart` can inject text through stdout or JSON `hookSpecificOutput.additionalContext`; for root sessions matching `compact`, it reaches the immediate continuation even after mid-turn automatic compaction. `PreCompact` and `PostCompact` match triggers `auto` or `manual`; their plain stdout is ignored. Use them for deterministic script actions, not as a substitute for recovery-context injection. A pre-compaction script can preserve existing notes or inspect available state; it cannot guarantee a fresh model-authored summary. Keep any hook output bounded and verify support on the installed host before relying on it. Without a configured hook, follow recovery whenever compaction is signaled, but do not claim deterministic event delivery.

This skill does not install hooks or alter Codex settings. Configuring the token threshold alone does not install recovery hooks.

Official references, checked 2026-10-30:

- [Codex configuration reference](https://learn.chatgpt.com/docs/config-file/config-reference): automatic compaction threshold.
- [Codex hooks](https://learn.chatgpt.com/docs/hooks): lifecycle matchers and immediate continuation context.
- [Responses API compaction](https://developers.openai.com/api/docs/guides/compaction): separate API configuration and compacted state.
