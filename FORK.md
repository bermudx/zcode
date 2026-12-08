# piz fork maintenance

## Identity and direction

- **Mode:** patch-carrying fork of [ZCode](https://github.com/zai-org/ZCode).
- **Purpose:** use ZCode's extra GLM Coding Plan usage allowance from a CLI,
  without having to use the Electron app or pay the memory cost of a separate
  heavy core for every CLI invocation/session. The operator prefers CLIs; the
  thin pi frontend and shared headless core are the means, not the reason.
- **Allowance context:** the operator reports that official binaries provide the
  extra usage. The supplied [announcement screenshot](docs/fork/evidence/zcode-150-percent-announcement.png)
  states: “ZCode users will continue to enjoy a 150% usage allowance on GLM Coding
  Plan.” This records the product motivation and announcement, not a fresh
  verification of our build's eligibility or actual account metering.
- **Maintainer / decisions:** bermudi (personal tool; no public support SLA).
- **Focus:** piz. The standalone zcode-allowance build is parked pending a memory
  redesign. Preserve it for reference; do not make it our integration target.
  Request signing is mandatory for the intended extra-usage path. It is already
  inherited by piz and is not retired by parking the standalone build.
- **Why a fork:** the current implementation crosses frontend, server startup,
  protocol and build boundaries; a wrapper alone does not contain these changes.
  Prefer upstream extension points and retire local patches where possible.
- **Lineage:** originally based on v3.15.1 (`aac4755666d09fdcd70272fcf063c077a639015f`);
  current fully integrated upstream base is recorded in [`UPSTREAM`](UPSTREAM).
- **Issues:** bring piz-specific failures to bermudi; no public fork tracker or
  hosting repository is configured. Do not send local-patch bugs to upstream
  without first reproducing on upstream.

## Repository roles

This is the maintained checkout, independent of the reference-library clone.
It starts at `1473554cf6fcbce50f3cff5aa562a6089898959c` from the old
`worktree/rapid-cloud-030e` branch. Existing history is preserved, not rewritten.

| Name | Role |
|---|---|
| `main` | Maintained piz product; no remote tracking branch yet |
| `upstream` / `upstream/main` | Public ZCode source / fetched mainline |
| `archive-source/*` | Imported reference branches from the old local clone |
| `feat/allowance-herdr` | Preserved standalone allowance branch; parked |
| `sync/<date>-<short-sha>` | Future upstream integration candidates |
| `patch/<topic>` | Future isolated product changes |
| `origin` | Configured 2026-11 (observed 2026-11-07, by or before the `c2d393f7` push) as `git@github.com:bermudi/piz.git`; repo transferred to `bermudx/zcode` 2026-11-08, local remote updated same day to `git@github.com:bermudx/zcode.git` (GitHub still redirects the old URL). Fetch and push both enabled; push policy below still applies |

`archive-source` points at the old local clone, not a hosted backup. Its refs
include old `main`, allowance, lucky-field and rapid-cloud tips. They are not
product branches or promises that every behavior will be carried forward.
This checkout has its own Git directory and copied objects, with no alternates
or hard-linked clone storage. It remains shallow: history before the original
boundary is unavailable. Deepen this writable repository when needed, never the
reference-library clone. Existing refs are preserved here; this is not yet an
off-machine backup.

Pushes are guarded locally: `push.default=nothing`, and `upstream`/`archive-source`
have `pushurl=DISABLED`. As of 2026-11-07 `origin` (bermudi/piz.git; renamed to
bermudx/zcode.git 2026-11-08) has push
**enabled** and `origin/main` sits behind local `main` at `c2d393f7` — this
differs from the guard state this file recorded before.
Feature-branch pushes to `origin`, draft PR creation and CI are authorized parts
of requested work; do not ask for separate approval. Pushes to `main` or other
protected branches still require the operator's explicit go-ahead
(clarified 2026-11-16). Merges and promotion also require operator approval.
Do not push to upstream, force-push, rename old branches, or delete old worktrees
as part of documentation maintenance. New carried-change commit subjects use
`fork:`. Merge upstream into candidate branches; do not rewrite existing history.
Repository-local rerere is enabled; review every replayed resolution.

## Compatibility and scope

- Source baseline: the exact SHA in UPSTREAM, not a README version label or an
  upstream desktop release. Track public `main`; available release tags lag it.
- Success requires both the intended extra-usage path and bounded incremental
  memory cost as CLI clients/sessions are added. A working terminal UI, a signed
  request, or a successful ordinary model turn alone does not prove the allowance.
  Signing is a hard product requirement, not an optional optimization. Preserve
  the signed provider-request path through the shared core; a candidate that
  drops or breaks signing cannot ship. Unsigned ordinary-quota operation does
  not satisfy this fork's goal. These are acceptance requirements, not a claim
  that runtime fallback behavior has already been changed. Verify
  actual eligibility/metering with observable service/account evidence when
  available, and label it unverified otherwise.
- One shared core process serves all workspaces, sessions and clients.
  The operator explicitly confirmed this requirement on 2026-11-08; it is not
  one core per workspace, provider or frontend. Workspace identity
  belongs to session routing and isolation inside the core, not to selecting
  a separate core process. Preserve workspace configuration, permission and
  session boundaries while sharing the process.
- Single-core transport/ownership (implemented on
  `fix/edit-from-here-last-message`, source review and isolated live verification
  accepted; not installed): the attach socket
  derives from the data root only (`<dataBaseDir>/.zcode/v2/sockets/core.sock`),
  never from workspace/provider/frontend. On Linux, clients auto-start the
  core as a transient `systemd --user` service
  (`piz-core-<sha256(socketPath)[:16]>`); requires systemd >= 254
  (`--expand-environment=no`). The user service manager owns its
  lifetime, so retiring any client scope (e.g. T3 ACP runtime) cannot kill it.
  Other Unix platforms reuse an already-listening socket but fail explicitly
  (no detached-spawn fallback) when the core is absent; win32 spawn stays
  unsupported. Session workspace refs, adoption/orphan/drain accounting and
  the no-plugins gate are unchanged.
- Client and shared core must be built and installed as a matched pair. No
  cross-version protocol compatibility promise exists yet.
- Preserve schema validation, workspace identity and path distinctions, session
  parentage/ownership, permission boundaries, event ordering and stale-run guards.
- Preserve default-new-session, explicit continue/resume, model catalog and
  attachments, queue/steer behavior, reconnect and actionable failures.
- Shared-core mode must retain the no-plugins entry gate. Do not silently add
  eager MCP children or move the monolith runtime into the thin client.
- Existing design documents describe intent, not proof of current behavior.
  Some contain stale implementation-status and runtime-preferences examples;
  consult current code and regression tests before using them as interface truth.
- No promise to maintain the original desktop/Web product or standalone TUI as
  user-facing fork products. Their shared contracts still require regression
  checks when touched. Unsupported attach ports remain explicitly unavailable.
- See [verification and acceptance](docs/fork/verification.md). Historical memory
  figures in archived notes are not a freshly measured baseline.

## Active patch inventory

Inventory groups describe carried behavior, not every historical commit. Upstream
submission/acceptance status is **unverified**; no fork PR links have been recorded.

| ID | Purpose / touched areas | Provenance and regression evidence (not rerun) | Removal condition |
|---|---|---|---|
| P001 | Extra-usage request path: signing and auth/security error policy in adapters request-security-edition and root shared policy; code presence does not prove allowance eligibility | `86ab5b13`, `df8bc4a7`; adapters `client-request-signing.test.ts`; [design](apps/zcode-cli/docs/design/v2/model/client-request-signing.md) | Only retire the local implementation when a verified replacement preserves mandatory signing and the supported extra-usage request path |
| P002 | Original TUI controls, paste routing, live transcript echo of drained queue inputs (`TurnSteerDrained.drainedInputs` → user rows in the shared reducer, idempotent by messageId with pendingInputId fallback, sensitive-prompt redaction on echo, visibility aligned with both resume authorities — no intent/text-based skip, `/compact` text not re-interpreted as visibility) and extracted frontend interfaces: CLI tui package | `090276d9`, `31a770cc`, `c0abfcb1`, `6ee50f58`, `c0527374` + `f4780a2b` review fixups; the 2026-10-27 merge into main supersedes the earlier id-less echo variant (`a40b6960`); tui keymap/paste/exit tests, `tui-events.test.ts` (drained row, duplicate delivery, pendingInputId fallback, compact intent renders like resume, `/compact`-looking text) | No remaining piz dependency, or upstream equivalent passes relevant regressions; no wholesale deletion without dependency audit |
| P003 | pi frontend: tui-pi, CLI selection/build wiring, architecture registration, clipboard image paste (`ctrl+v`/`alt+v`), `/skill` argument completion, kitty key-release filtering in chord dispatch, constant three-row footer (activity + pwd/branch row + two-zone stats row; 2026-10-27 verbatim pi parity: `↑↓R[W] CH% $cost ctx(auto)` segment gates + ctx threshold coloring + `•` identity separators + provider-prefix rule + provider-balance-style pwd-row quota slot), startup `PiBanner` (logo/version/hints/model scope), `userBg` user message block, `markdown*` terminal theme, transcript rendering polish (borderless volume-balanced markdown tables with fence-aware scanning + narrow-table width guard, `json`-fence pretty-printing for provider tool narration, thought/tool part-row restyle + inter-part rhythm; `TranscriptMarkdown` in tui-pi), `!` shell escape (interactive bash/zsh `$SHELL` `+m -ic` in an isolated session/process group so rc aliases/functions apply, non-bash/zsh, missing or non-executable `$SHELL` falls back to deterministic non-interactive `/bin/bash -c`; `!!` opt-out; output keeps the tail at 64k chars / 2000 lines and spills the full output to `<tmpdir>/piz-shell-<hex>.log` (0600) with a `[Output truncated. Full output: …]` notice in block, transcript row, status line and collapsed display — resolution history: interactive `80729ec8`/`f5241576` → deterministic `8888d7e9` (pi port) → interactive again `07e8b06a` on the hardened runner; `8888d7e9`'s head truncation superseded by `8fbbfba5`) | `570ebd20` through `7e859585` and later skills/image-paste commits plus `b0468c92`, `76335676`, `4422deb7`, `058685af`, `4163f747`, `63f379a2`, `f4780a2b`, `!` port `80729ec8`→`8888d7e9`→`8fbbfba5`, interactive resolution `4d0b7a5a`/`07e8b06a`; tui-pi tests incl. projection, composer, history (incl. kitty press/repeat/release), panels, terminal-drain, mentions, shell, wrapping, image-paste, banner, footer and transcript-markdown; [design](apps/zcode-cli/docs/design/v2/tui-pi-frontend.md) | Upstream frontend meets our interaction and resource requirements |
| P004 | Shared core and thin attach client: bootstrap socket listener, CLI attach/spawn/build, root shared protocol; attach `/skill` list + suggestions via `skills/referenceCatalog` additive fields; attach custom-command catalog via new `commands/referenceCatalog` (composer `/` panel + `/help`; expansion stays in the core input facade, local `listAttachCustomCommands` scan removed); coding-plan quota read via new `usage/codingPlanQuota` (account-level snapshot fetched core-side from the Registry's coding-plan provider — API-key access from provider config **or** zhipu-account individual-coding-plan entitlement via the account credential port `providerRuntimeHeadersPort` (2026-10-28; same owner as model-request auth, manual plan key or OAuth-derived project token), feeding the tui-pi footer quota cluster; readUsageQuota absent → cluster silent; tui-pi failure diagnostics deduped per message + 60s idle-tick backoff so permanent no-credential states log exactly once per episode); herdr pane lifecycle reporter for `zcode-attach` (bounded retry + 30s heartbeat re-assert + always-on throttled stderr diagnostics, since a single lost `working` report pins herdr idle/done for a whole turn) plus `ZCODE_ATTACH_CORE` spawn marker suppressing the shared core's zcode hook; attach bare `/resume` opens the commandCenter session picker (workspace-scoped `session/list`, full schema validation, current session excluded, updatedAt desc — no latest-session guessing) and `/resume <id|unique-prefix>` shares the entry resolver with workspace on `session/resume`; startup + `/new` `session/create` uses `persistence:"deferred"` so unsent drafts stay out of `session/list` until the first accepted send promotes them | `32dc8799` through later attach fixes including `61abbc11`, plus `887668fb`..`d68db6ab` and the 2026-10-24 reporter-durability commit; CLI attach tests, bootstrap socket-listener + skill-reference-catalog, root shared attach contract, `attach-herdr-reporter` (incl. retry/argv-reuse/heartbeat regressions) + `app-server-spawn` marker tests; `patch/resume-session-picker` attach-adapter picker/error regressions + deferred create assertions, bootstrap `session-selection-protocol` deferred→immediate admission; [design](apps/zcode-cli/docs/design/v2/tui-attach-shared-core.md) | Upstream shared-core mode covers no-plugin isolation, matched builds, sessions, reconnect and low per-client cost |
| P005 | Interactive unresolved slash input routed as a normal prompt | piz `2f55f457`; allowance has a different patch `c6b36ad5`; coverage (audited 2026-10-26): verbatim forward incl. attachments + default no-opt-in "Unknown command" + headless e2e `--prompt /nope` + attach e2e via real command center asserting exactly one `session/send` + custom-command expansion precedence + recognized builtins staying local (cli.unit / attach-adapter); TUI-lane wiring pinned by `ff7bf885` (2026-10-26); still open: attach unresolved-slash **with attachments** over a real socket | Upstream equivalent verified on piz, including recognized slash commands |
| P006 | `piz acp`: stable ACP v1 stdio adapter inside the thin client (`zcode-attach.cjs`), one lazy core lane per `cwd`; `session/new`/`session/resume`/`session/close`, `session/prompt`/`session/cancel`/`session/update`, `session/request_permission` answering with core's `option.response`, form elicitation for `AskUserQuestion` (string enum; multi-select as typed text) and explicit approve/reject for `ExitPlanMode`, plan/build modes, model config option plus the GLM compact cap, client-declared MCP through `session/new`/`session/resume` `mcpServers` (issue #31; see the client-MCP row under later carried behavior), auth outside ACP | `patch/acp-frontend`; CLI `tsc --noEmit`; `tests/acp-project.test.ts`, `tests/acp-agent.test.ts`, replaced `routes acp to the ACP stdio adapter`; built-binary stdio handshake (initialize) with pure JSON stdout; T3 0.1.6 acceptance (cancel vs rollback order, live-turn resume, form rendering, full GLM turn, RSS, signing) **not run** | Retire when ACP v1 is superseded or T3 drops the local ACP command |

**Session-health invariants (merged `9abdd086`, promoted in the `e37ed9d9` pair):**
draft-aware subagent reads preserve deferred persistence and real missing-parent
errors; trusted no-plugin command discovery must avoid bundled-plugin seed/hash
work without freezing workspace commands; numeric usage counters must reach the
logs. Since the 4.2.0 sync, upstream's `isTokenCountKeyName` allowlist covers
the prefixed counters by name, and the fork adds one case of its own: the bare
`tokens` key, only with a finite non-negative integer. Regression handles are
`session-lifecycle-logging`, the pre-first-prompt cases in `session-persistence`,
`logging`, `plugins`, `command-reference-catalog`, and the no-plugin snapshot
case in `zcode-protocol`. Retire these fixes when upstream covers those same
invariants; do not duplicate the upstream model-selection deferral fix.
See the [2026-11-03 verification record](docs/fork/reports/2026-11-03-session-health.md)
for the source checks and artifact limitations; it is not an installation record.

**Retired at the 2026-12-07 sync (4.2.0), because upstream now owns the
behaviour:** the Z.AI business-token exchange at login (#71; upstream's
`exchangeZaiBusinessToken` makes the same exchange and has no cache), SendMessage
redelivery to a running subagent (`353dfc2c`; **a behaviour change**: upstream
removed the pending-message queue, so a message a running child cannot take now
fails with "Nothing was queued; send it again in a moment" instead of being
delivered later), and serialized subagent artifact writes during shutdown
(#104, `07b09cbe`; upstream claims the terminal state before it writes
artifacts). The fork's #104 regression stays and guards that order. The fork's
only remaining delta on the Z.AI login exchange is #50's `loginFailure` reason.
Details are in the 2026-12-07 log entry.

**Pending audit, not a carried-patch claim:** allowance-only `da309372` and
`bac3682c` provide queue/transcript behavior absent from piz's ancestry; compare
behavior before deciding whether to port. Do not blindly cherry-pick these or
the different slash-input fix. lucky-field is contained in allowance, not in piz.

**Later carried behavior (2026-10-26 inventory audit):** the rows above group
behavior by product area and predate several carried changes; these are the
verified in-main areas the 2026-10-26 review found missing from the P-rows.
Count these interfaces when budgeting syncs.

| Behavior | Provenance | Maps to |
|---|---|---|
| Shell aliases loaded into exec startup snapshots + eval-wrap for sourced commands | `3b2f3eb4` | adapters exec (bash-startup-script, shell-init-snapshot) |
| Session plan overlay projected into `settings.mode.current` | `508d1c77` | protocol/bootstrap |
| tui-pi `!` shell escape (interactive bash/zsh `$SHELL` `+m -ic` so rc aliases apply — resolution restored by `patch/shell-escape-aliases`, other/missing `$SHELL` falls back to deterministic `/bin/bash -c`; tree kill, `!!` opt-out; tail truncation + `<tmpdir>/piz-shell-*.log` spill, pi bash-executor parity) | `80729ec8`, `f5241576` → `8888d7e9` → `8fbbfba5` → `4d0b7a5a`, `07e8b06a` | P003 |
| ExitPlanMode plan rendered as readable markdown | `4f6d847b` | tui |
| Detach/adopt lifecycle: detach keeps sessions alive, adopt-on-resume, bounded orphan window, busy-fact reaper | `f95b9b29`, `3d6c2785`, `04a0c046`, `b9e4b0b8` | P004 (attach-core lifecycle) |
| Busy-quit choice (detach vs stop & quit) + ctrl-d decision fold | `68b5043b`, `87f433f8` | tui / tui-pi |
| Pi-style usage cluster + live subagent surface | `36076bf8`+ | tui-pi |
| Keymap additions (ctrl+x copy last reply, ctrl+n /new, ctrl+t thinking, ctrl+o info) | `0b7c1301` | tui-pi |
| Steer/queue parity (busy Enter steers, Ctrl+Q queues, Alt+Up restores) + drained inputs rendered as transcript user rows (2026-10-27 merge replaced the tui reducer with the transcript-polish variant: stable ids, redaction, resume-aligned visibility — see P002) | `fbe7dbee`, `a40b6960` (merges `4855b2b4`, `086f08c7`), superseded reducer from `c0527374`+`f4780a2b` | spans shared protocol schema, bootstrap server-ops, attach client, tui, tui-pi |
| App-server ready budget: 60s window starting at spawn completion | `6537f416` | P004 (app-server-spawn) |
| Attach resume: unique id-prefix expansion + surfaced resume failures | `9b46915f` | P004 (attach entry) |
| ACP reasoning effort: `session/set_config_option` `thought_level` (category `thought_level`) with choices from the current model's `reasoning.levels` (not the attach handle's unioned `thoughtLevel.available`), validated at the boundary, set through core `session/setThoughtLevel`; current falls back to the first level, never `""` | `99e5646d`, `366d2504` (merged `a2e129f4`; [report](docs/fork/reports/2026-11-07-acp-effort-discovery.md)) | P004 (ACP frontend) |
| ACP local commands `/goal` + `/target` and `/dwf`: intercepted in `session/prompt` before P005 forwarding, routed through the same core ops the TUI command center uses (`session/goal` with an adapter-generated inputId, `v4/conversation/workflowRuns`, `session/cancelBackgroundTask` with the strict `taskId` key, v4 `resumeWorkflowRun` with the shared rejection prefix); response rendered as one `agent_message_chunk`, goal set/replace/resume keeps the ACP prompt open until the first continuation turn settles (settlement sink armed before the op is sent — a fast-failing turn cannot strand the prompt; a no-turn-start backstop bounds the wait when the queued continuation never starts a turn), `session/cancel` returns `cancelled` and still reaches the core stop during later goal-loop turns (fallback when no in-flight entry; dwf commands never issue a stop); `available_commands_update` after session/new+resume advertises exactly the routed commands; `AttachSessionHandle` gained `goalCommand` + `listDynamicWorkflowRuns`/`resumeWorkflowRun` (wire body in `attach-goal-dwf-ops.ts`), which also unblocks `/dwf` on the attach TUI lane (previously "not available in this client"); dwf engine gate unchanged (core fail-closed) | `patch/acp-goal-dwf` | P006 (ACP frontend) + P004 attach surface |
| `--model` startup model selection (attach entry + banner); since `a68e1a1d` bare names are case-insensitive, prefer the session's current provider on ambiguity, and take a quoted `$effort` suffix validated against catalog levels (`--model glm-5.3`, `--model 'glm-5.3$high'`); other ambiguity still fails pre-TUI | `3db70344`, `7a31c5e5` (merged `a68e1a1d`, piz review `b95b575f`; [report](docs/fork/reports/2026-11-07-short-model-aliases.md)) | P004 (attach entry) |
| Per-session auto-compact window cap: additive `compactContextWindow` on `session/create`/`session/resume` + `session/setCompactContextWindow`, core `compact.contextWindowCap` = min(cap, model window), compaction-only (no provider limits, no protocol/snapshot denominators — 2026-11-02 revision: the footer ctx gauge clamps client-side via the same predicate, `patch/footer-compact-gauge`); cap constants/predicates live in `@zcode/shared` `compact-context-window.ts` (single source for wire + display); piz attach sets 262_000 for GLM (`/^glm-/i`) and follows model switches/resume — spec [compact/plan.md M2.1](apps/zcode-cli/docs/design/v2/compact/plan.md); v4 `createSession` deliberately untouched | `patch/compact-context-window`, merged `158a31d2`; display clamp `25bf5e32`/`9fd03361` (post-rebase SHAs) | P004 (shared protocol + attach client) + core compact |
| Attach exit-resume hint: after normal TUI exit (exit 0 + bound session id) the attach client prints `Resume this session with:` + `piz|zcode attach --resume <id>` to stdout once the terminal is restored; id follows /new /resume /fork via `getMainSessionId`; empty sessions print too (predictability over content-gating); signal exits and non-0 exits silent; opentui-frontend lane deviation recorded in spec | `patch/exit-resume-hint` `40e25506` + review fix-pass `c47d1e63`; suite-stability rides along in `6e16e0ce`; spec [tui-attach-shared-core.md](apps/zcode-cli/docs/design/v2/tui-attach-shared-core.md); 4 regressions `tests/attach-exit-resume-hint.test.ts` | P004 (attach client) |
| Provider auth-failure log payload: 401/403 model failures log `providerErrorType/Message/Code` + cause-chain-extracted (TerminalStreamChunkError), credential-shape-redacted, 1500-char-capped `providerResponseBody`, plus the previously dropped `errorCode/errorPhase/exceptionType/providerRequestId`; log-only — status events, session events, classification, retry policy unchanged | `patch/auth-failure-diagnostics` `3cf8e1ff` (builder: second agent, operator-authorized; 4 regressions `runner-status-fanout.test.ts`); spec [stream-error-retry.md](apps/zcode-cli/docs/design/v2/model/stream-error-retry.md) | P001 (adapters model runner diagnostics) |

**Client-declared MCP over ACP (issue #31), merged #34 on 2026-11-12:**
`session/new`/`session/resume` `mcpServers` is a complete session override
(`[]` means none). Client servers are session-owned with session isolation
and are trusted configuration from the owning protocol client. A
`--no-plugins` core skips disk and plugin MCP but honors the declaration and
creates its MCP port lazily. Since the 4.0.0 sync the declaration reaches
upstream `McpSession` only through the fork's [override
source](GLOSSARY.md) (`core/src/runtime/mcp-client-session.ts`): the
runtime publishes one snapshot at a [turn boundary](GLOSSARY.md), a detach
publishes the empty set, an [adoption](GLOSSARY.md) republishes, and an
unchanged declaration with dead servers gets one `revalidate` reconnect per
explicit configure/resume ([reconnect debt](GLOSSARY.md)). The fork's own
apply and startup paths (`prepareBorrowedMcp`, `borrowMcpAccess`,
`mcpInFlightConnects`, the version-tracked apply in `methods/mcp.ts`) were
retired in that port; `methods/mcp.ts` is upstream's file again. Contract:
[acp-frontend.md](docs/design/v2/acp-frontend.md) "Client MCP extension".
Evidence: [the fork report](docs/fork/reports/acp-mcp-tools.md) covers the
implementation before the port and is history. The ported implementation
has no real-T3 acceptance yet. Maps to P006 and P004.

At import, piz differed from the upstream base by 37 commits / 155 files /
15,878 insertions / 443 deletions, before these maintenance documents. This is
substantial core divergence; count touched interfaces and upstream churn, not
just commits, when budgeting syncs.

## Maintenance and security

- **Owner:** bermudi; agents investigate and prepare candidates, operator owns
  release and compatibility decisions. No unattended updater has been enabled.
- **Cadence:** proposed weekly public-main review, plus review before planned
  development; recurring scheduling is not configured or approved here.
- **Security:** review upstream advisories, mainline security fixes and dependency
  advisories for applicability to our changed runtime. Urgent applicable fixes
  take priority over ordinary syncs. No guaranteed response time or public SLA.
- **Supported line:** local piz product only; no historical backport commitment.
- **Sync procedure:** [upstream integration plan](docs/fork/upstream-sync.md).
- **Effort limit:** if a sync repeatedly conflicts at core seams, stop and report
  the seam and options rather than layering workarounds. No fixed time budget
  has been agreed.
- **Exit:** retire patches when verified upstream replacements exist. Reconsider
  scope if resource goals or maintainability cannot be met. Changing to an
  independent product, archiving or publishing remains an operator decision.

## Builds and installation

| Command | Installed source |
|---|---|
| `~/.local/bin/piz` | this checkout's `packages/cli/dist-runtime/` matched pair (written only by `scripts/promote-piz.sh` / `scripts/promote-piz-from-ci.sh`, both of which refuse anything but a clean `main`); core pinned to the same dir's `zcode.cjs` via `ZCODE_SERVER_BIN`. Currently the `f7197ca5` pair — includes bounded attach event replay with the unbounded fallback for older cores (#114, closes #106), promoted 2026-11-28 from dispatch run 46184190347 on `main`, green full tier — see [verification](docs/fork/verification.md) and the [promotion policy](docs/fork/promotion.md) |
| `~/.local/bin/zcode` | reference clone's standalone allowance `zcode.cjs` (unchanged; `PATH` `zcode` is not piz) |

The external `zcode-allowance-update` script manages the parked standalone tree;
**do not use it to update piz**.

**Build/promote flow and runner budget (2026-11-19):** single-page policy in
[docs/fork/promotion.md](docs/fork/promotion.md) — dispatch `ci` on `main`
only, one dispatch per promotion, promote the green artifact, reuse
tree-identical artifacts instead of re-dispatching, and respect the Blacksmith
3000 runner-min/month ceiling (measured Nov 1–19: ~850 min; failures were 43%).

**Promotion policy (2026-10-24):** promote only from a clean `main`, never
from patch branches — `promote-piz.sh` refuses otherwise. A branch-only
promotion regresses the next main-based promotion (this happened once with
the resume fix and is the reason the gate is mechanical).

**Promotion gate (2026-11-06):** test scope follows the change. Frontend-only and
docs-only promotions take the selected tier; everything else, plus sync, keeps full
coverage. A new test failure blocks promotion unless baseline evidence or an
explicit operator waiver is recorded. See
[Promotion gate](docs/fork/verification.md#promotion-gate).

Use pinned tools from `mise.toml`; see [build/check commands](docs/fork/verification.md).
The full core build and `build:attach` thin client must be paired. Next install
work must stage a versioned pair outside development worktrees, attach full Git
SHA/build identity, exercise it, and retain the previous pair for rollback.
Wrapper migration and core restart are separate from establishing this checkout.
A running core does not change when its bundle is rebuilt.

Upstream package/version identities remain unchanged. They do not identify our
build; a SemVer `+piz` suffix would not increase precedence. No fork package
versioning, updater, publishing, signing or public release process is configured.
Inherited release commands are not authorized release procedures. Preserve the
Apache-2.0 license and upstream attribution. Do not publish under upstream's
identity or enable inherited upload/update paths without a separate audit.

## Maintenance log

### 2026-11-28 — promote bounded attach replay

- Promoted matching client/core from green main dispatch `46184190347`:
  `PROMOTED_FROM` and `PROMOTED_ON` are
  `f7197ca585af08d8517cd90e434f733578825e1d`, and `PROMOTED_CI_RUN` is
  `46184190347`. `piz --version` reports `0.18.0`.
- The full tier reported 16,253 Vitest results, 0 new, 0 known, 0 flaky; no
  retries. PR #114 bounds attach event replay and falls back to unbounded
  replay on a core without `boundedRawReplay` (issue #106).
- No dependency manifest or lockfile changed since the previously installed
  `2af2ab32` pair, so no dependency install was needed.
- The promoter retained the prior pair at
  `apps/zcode-cli/packages/cli/.dist-runtime.ci.rQarXC.rollback`. No running
  core was restarted; an already-running core keeps its previous code until
  separately restarted. Live image-heavy attach behavior on the promoted pair
  remains unverified.

### 2026-11-27 — promote queued ACP prompt and subagent artifact fixes

- Promoted matching client/core from green main dispatch `45920032662`:
  `PROMOTED_FROM` and `PROMOTED_ON` are
  `2af2ab32c68bcaf7c5932211ef41ded16e47184f`, and `PROMOTED_CI_RUN` is
  `45920032662`. `piz --version` reports `0.18.0`.
- The full tier completed with one MCP OAuth test passing on isolated retry;
  details and the earlier failed promotion run are in
  [verification](docs/fork/verification.md#2026-11-27-acp-queue-promotion).
  No dependency manifest or lockfile changed since the previously installed
  `339179ef` pair, so no dependency install was needed.
- The promoter retained the prior pair at
  `apps/zcode-cli/packages/cli/.dist-runtime.ci.xMuLa9.rollback`.
  No running core was restarted and the stuck T3 thread was not changed.
  Live ACP behavior remains unverified; an already-running core keeps its
  previous code until separately restarted.

### 2026-10-22 — correct the reason for the fork

- Operator clarified the actual goal: obtain the official binaries' extra GLM
  Coding Plan usage through a preferred CLI, without Electron or a heavy core
  per invocation/session. Low-memory shared-core architecture serves that goal.
- Preserved the supplied 150% announcement screenshot and distinguished that
  announcement from unverified end-to-end allowance/metering for our build.
- Updated purpose, README notices, agent direction and verification requirements.
  Signing is explicitly mandatory: no sync may drop it or substitute unsigned
  ordinary-quota operation. Local code may retire only behind a verified signed
  replacement. Documentation only; no eligibility test, model call or runtime change.

### 2026-10-22 — establish maintained piz checkout; upstream check is a no-op

- Operator chose piz as future focus; standalone allowance needs a memory rethink.
- Public `main` / HEAD: `3c5b227649371507ddc4eb46ac5133afe6db1cab`, already fully
  integrated in piz. No incoming mainline commits; UPSTREAM is not advanced.
- GitHub releases endpoint returned v3.14.3; advertised tags were v3.14.3 and
  v3.15.1. Other branch `feat/ui-plugin` was observed, not reviewed or imported.
- Created independent local checkout from the old repo, checked out piz tip on
  new `main`, preserved reference branches/tags, fetched public upstream/main
  only into this new writable repo, and configured push guards.
- Added maintenance records and fork README notices. Preserved old piz agent
  notes and the original checkout's AGENTS snapshot including uncommitted notes under
  [docs/fork/archive](docs/fork/archive). Original dirty work remains untouched.
- No merge conflicts or patch retirement: no source integration performed.
- Checks: remote refs/API, base ancestry, clone/ref independence, document links,
  whitespace and baseline content; application checks not run. The inherited
  freshness script skips its checks without origin/main and is not a valid
  freshness gate for this remote mapping.
- Not built, installed, pushed or released. Follow-up: allowance-only behavior
  audit, dependency/bootstrap verification, tested build and installation plan.

### 2026-10-29 — attach footer session seeds (patch/attach-footer-seed)

- Restored the pi-style stats cluster on the attach lane (`↑in ↓out Rcache
  CH% $cost ctx/window`): the cluster counted live events only, so any
  attached/resumed session showed an empty left zone until the next turn.
- Protocol: additive `runtime.usageTotals` on the session snapshot
  (`packages/shared/zcode-protocol-legacy-types`), folded server-side from
  the session eventStore via new contracts `summarizeSessionUsageTotals`
  (same event set + field semantics as the TUI accumulator: `model_complete`
  + failed `model_request_failed` with usage; runtime memory-ledger scope).
- Client: `sessionSnapshotSeed` (new `attach-projection.ts`) projects
  `runtime.contextUsage`/`projection` + `usageTotals` into `initialResult`
  and `/new` `/resume` `/fork` swap results; `applyResult` now applies
  `resetSessionProjection` before merging seeds (previously erased them);
  `UsageTotalsAccumulator.seed()` folds totals + latest cache-hit rate;
  `applyModelCompleteEvent` now honors `payload.contextWindow`; stats line
  falls back to the current model's catalog `contextWindow` (pi parity,
  provider-matched).
- Fixed a quiet bug: `subscribeSessionEvents` bound the TUI's durable sink
  to the handle current at subscription time; `/new` `/resume` `/fork`
  swapped `current` but the sink stayed on the old handle. Sinks now
  migrate via `durableSinks` + `runtime.onSessionBound` (monolith
  `sessionEventRelay` semantics).
- Design docs updated: tui-pi-frontend.md (fold provenance, ctx-window
  chain), tui-attach-shared-core.md (seed path, sink migration).

### 2026-10-29 — restore two-row footer (patch/attach-footer-seed)

- Operator direction is two rows; the 3324315f-era three-row layout (activity
  + pwd + stats) is superseded by the restored double-row form: activity row
  (spinner + status + right-aligned quota cluster) + meta row (`~/cwd
  (branch)` + `↑↓ R CH $ ctx` left, identity right).
- Quota moved to the activity row's right edge via `appendFooterRightZone`
  (pi provider-balance alignment; drops the quota text rather than
  truncating status/spinner when <2 columns remain). `formatPwdRow` removed;
  `formatMetaLine` composes the meta row from `formatPwdLine` + the shared
  stats-left segments; `formatStatsLine` remains as the no-cwd form.

### 2026-10-29 — promotion of bf6d3a16 (attach footer seeds + two-row layout)

- Merge `bf6d3a16` carried `patch/attach-footer-seed` to `main` unchanged
  (merge-commit only, no conflict edits). Build:
  `turbo run build --filter=@zcode/cli...` from `apps/zcode-cli` — 12/12,
  cache misses on `tui`/`tui-pi`/`cli`.
- Freshness spot-check: `usageTotals`/`sessionSnapshotSeed`/
  `formatMetaLine`/`summarizeSessionUsageTotals` present in
  `cli/dist/zcode-attach.cjs`, `tui-pi/dist/index.js`,
  `tui/dist/index.js`, and in the frozen `dist-runtime` copies.
- `sh apps/zcode-cli/scripts/promote-piz.sh` from clean `main`.
- Live-core note: `runtime.usageTotals` is folded core-side; a core still
  running the previous build simply omits the additive field (clients
  degrade gracefully to live-only counting). Client-side fixes (two-row
  footer, sink migration, ctx-window plumbing) take effect on next `piz`
  launch; the session seed requires a core restart to be observable.

### 2026-11-01 — prune off-product inherited agent skills

- Removed upstream-inherited skills outside fork scope:
  `.agents/skills/{agent-browser,ai-elements,dogfood,e2e-case-lifecycle,electron}`
  and `apps/zcode-cli/.agents/skills/vercel-react-view-transitions`.
  agent-browser's worktree deletion predates this entry (uncommitted operator
  work); the rest target Electron/desktop-E2E/web-chat-UI workflows the fork
  does not ship. Kept: architecture-governance, session-management, dep-refs,
  feature-boundary-planner, react-best-practices (×2), session/attachment
  fixtures, opentui — all load-bearing per working rules or for tui-pi.
- Updated `third-party/copied-components.json` to match (ai-elements entry
  now covers only `packages/ui` components; agent-browser skills entry and
  its license snapshot removed) and dropped the stale
  `vercel-react-view-transitions` entry in `apps/zcode-cli/skills-lock.json`.
  `THIRD-PARTY-NOTICES.md` is generated — it refreshes on the next notices
  run, which also remains gated on other pre-existing drift (e.g.
  `third-party/README.md` prose still lists the deleted dirs).
- `feature-boundary-planner` still names `e2e-case-lifecycle` as a handoff
  target; the reference is now dangling (kept file untouched — it is
  upstream-owned content, and a dead pointer is cheaper than a permanent
  content-conflict surface).
- Added the [fork-deleted paths](docs/fork/upstream-sync.md#fork-deleted-paths)
  policy: modify/delete conflicts under those prefixes resolve to
  "stay deleted" mechanically during sync merges.

### 2026-11-01 — attach input submission migrated to v4 `v4/command`

- piz's send path no longer touches `session/send`/`session/stop` (both marked
  `@deprecated` upstream; host consumers already removed): idle submit and
  Ctrl+Q replay go through `v4/command` `sendText`, busy Enter through
  `requestedDelivery:"guide"`, stop (abort + stop&quit) through `v4/command`
  `stop`, attachments through `v4/attachment/begin→chunk→commit` refs with
  disk-path direct refs. Client queue ownership (Ctrl+Q local FIFO) unchanged;
  signing untouched (it lives core-side).
- New cli attach modules `attach-v4-command/attachments/input.ts`; legacy
  inline attachment mapper deleted. Envelope/ACK/upload schemas shared with
  `@zcode/shared/zcode-protocol-v4` (no private wire shapes). Design notes:
  [tui-attach-shared-core.md](apps/zcode-cli/docs/design/v2/tui-attach-shared-core.md)
  "Input submission migration to v4".
- Verification (worktree, dev build only — installed `piz` pair NOT touched):
  `@zcode/cli` typecheck + oxlint clean; `architecture:check --changed` 0 new;
  attach-adapter suite 43/46 pass — 3 failures spawn a real app-server binary
  and fail identically on the unmodified baseline (10 more in the entry suites,
  same class); no live-core e2e was run. Remaining legacy protocol surface
  piz still needs is listed in the design doc section above.
- 2026-11-02 core fix (first live e2e): every attach submit failed with a
  `session_input → session(id)` FK error. Legacy `session/create` marks the
  record `persistence:"immediate"` while the runtime only writes the session
  row on first input; v4 admission trusted the record and wrote the ledger
  first. Admission now also runs first-persistence when
  `runtime.isSessionPersisted?.() === false` (absent method = no trigger).
  Spec bullet in the "Input submission migration to v4" invariants; regression
  `bootstrap/tests/v4-legacy-create-admission.test.ts` (fails without the fix).
  Live e2e (dev build on sync+v4 combo, scratch workspace, GLM-5.3): idle
  submit, guide steer, Ctrl+Q queue/replay, double-Esc stop + new turn,
  clipboard image upload, exit resume hint + `--resume` replay all pass.
  Not verified live: signing/allowance on the v4 path. Pre-existing, seen on
  installed piz too: user abort is logged `model.network.failed` and the UI
  shows "Model request failed".
### 2026-11-01 — promotion of 158a31d2 (per-session compactContextWindow cap)

- Merge `158a31d2` carried `patch/compact-context-window` to `main` unchanged
  (merge-commit only, no conflict edits; spec compact/plan.md M2.1 had landed
  on the branch first). Build:
  `turbo run build --filter=@zcode/cli...` from `apps/zcode-cli` — 12/12,
  all cache hits (identical tree built on the branch); `build:attach` rerun.
- Freshness spot-check: `compactContextWindow`/`setCompactContextWindow`/
  `contextWindowCap` present in `cli/dist/zcode.cjs`; `compactContextWindow`,
  `setCompactContextWindow`, `GLM_COMPACT_CONTEXT_WINDOW = 262e3` (esbuild's
  spelling of 262_000) in `cli/dist/zcode-attach.cjs` and in the frozen
  `dist-runtime` copies.
- `sh apps/zcode-cli/scripts/promote-piz.sh` from clean `main`.
- Live-core note: `session/setCompactContextWindow` is a new additive op;
  a core still running the previous build answers `-32601` and clients treat
  that as silent no-op (covered by the mid-switch test). The cap takes effect
  on next `piz` launch against a restarted core.

### 2026-11-02 — `!` escape output spill (patch/shell-output-spill)

- Operator asked for pi's oversized-output behavior on `!cmd`; investigation
  showed no core patch is needed — the client runs the command, owns the
  filesystem and composes the `<shell-output>` block, so the spill is
  entirely tui-pi-side (`8888d7e9`'s "no append-local-message verb" blocker
  only ever applied to history placement, not to referencing a file path in
  the block text).
- Semantics ported from pi-mono bash-executor: tail truncation at 64k
  chars / 2000 lines (oversize sole line keeps its last 64k chars), full
  output streamed to `<tmpdir>/piz-shell-<hex>.log` (0600, `wx`, lazy open
  + backfill at the 64k threshold, finish-time fallback for lines-only
  overflow, 128k-char rolling buffer), `fullOutputPath` delivered only
  after the stream drains, failed spill degrades to a pathless notice +
  one stderr diagnostic. `truncated=true full_output="…"` block attributes
  + `[Output truncated. Full output: …]` in block, transcript row, status
  line and collapsed display notice; `!!` still excluded from context but
  spills for the operator. Divergence from pi kept at first: spill file held
  raw output (pi writes sanitized text core-side) — superseded by the review
  fix below, which sanitizes the whole stream like pi.
- Spec first (`b8868466` also corrected the design doc's stale
  interactive-`-ic` section), then implementation `8fbbfba5`, then the
  2026-11-02 subagent review fix: sanitize per chunk BEFORE accounting,
  rolling buffer and spill writes (one sanitized stream, exact pi
  semantics; the raw-file divergence is dropped — mixing a sanitized
  backfill with raw tail writes would corrupt the file), and deliver
  `fullOutputPath` whenever a spill exists so threshold-edge untruncated
  runs leave no unreferenced 0600 file. tui-pi: 259/259 tests (9 spill
  regressions incl. end-to-end block delivery, char/line boundary
  off-by-one pins, control-char-heavy output), typecheck + oxlint clean;
  `architecture:check --changed` green after recording pre-existing
  `status-line.test.ts` (812 lines per the tool's counting, since main
  `c7bb87c1`; invisible to main's empty-diff gate, surfaced by this
  branch's reverse-dependency closure) in `.architecture-baseline.json`.
  Not promoted; awaits merge + verification matrix.

### 2026-11-02 — `!` escape interactive `$SHELL` resolution (patch/shell-escape-aliases)

- Operator: `!cmd` ignored rc aliases — want `!gs` instead of `!git status`.
  Stacked on `patch/shell-escape-aliases` (branched from
  `patch/shell-output-spill`, same file).
- Re-flip of a recorded decision, with cause: `8888d7e9` replaced the
  `80729ec8`/`f5241576` interactive `$SHELL -ic` resolution as collateral
  of the pi-mono execution port (tree kill, idle-pipe grace, sanitize,
  `!!`) — not as a rejection of alias support. This restores the
  interactive resolution on top of the hardened runner: executable
  bash/zsh `$SHELL` → `+m -ic` (argv transport); other/missing
  `$SHELL` → the pi chain unchanged; Windows never interactive. The
  core-side shell-init-snapshot route (`3b2f3eb4`, model bash tool) was
  considered and rejected for the client: the thin client must not own
  core storage/snapshot lifecycle, and `-ic` is always-current where a
  snapshot can go stale.
- Startup noise: `zsh +m -ic` under setsid is silent (measured ~50ms with
  the full rc; operator's `gs` alias resolves); bash emits two known
  job-control/tty-pgrp stderr lines — stripped from the captured tail at
  finish, spill file keeps them (stays the sanitized full stream).
- Spec first (`4d0b7a5a`), then implementation + regressions (`07e8b06a`):
  resolution precedence (incl. `env:{}` pins against host `SHELL` leak,
  fish never interactive), real rc-alias runs for zsh+bash with seeded
  temp-HOME rc (+ZDOTDIR), noise strip under a real detached spawn,
  fallback keeps no-rc semantics. UI harness env omits SHELL so panel
  tests stay deterministic. tui-pi: 261/261 tests, typecheck + oxlint
  clean; `architecture:check --changed` 0 new violations. Not promoted;
  awaits merge + verification matrix.

### 2026-11-02 — footer ctx gauge follows the compact cap (patch/footer-compact-gauge)

- Operator: footer read `0.0%/1.0M` on GLM sessions whose auto-compact
  fires at ~228K — the gauge's 100% mark sat at ~4.4x the trigger; worse
  than useless, misleading. M2.1 had deliberately scoped the footer
  denominator out; operator overruled, spec amended (decision recorded in
  M2.1 and tui-pi-frontend.md). Stacked on `patch/shell-escape-aliases`.
- Design: display-side clamp only — protocol/core window semantics
  untouched. The GLM cap predicate moved to `@zcode/shared`
  (`compact-context-window.ts`; `attach-compact-cap.ts` re-exports) so the
  wire value attach sends and the footer denominator come from one source
  and cannot drift. `effectiveContextUsage()` (tui-pi status-line):
  payload window → catalog fallback → `min(cap, window)`, cap alone when
  no window is known (`?/262k`); `(auto)` renders while a cap is active
  (was a never-set dead flag); pi threshold coloring on the clamped
  percent puts the trigger (~87%) in the warning zone. SessionInfoPanel
  ctx row uses the same finalizer.
- architecture-policy.yaml: unmanaged-new-file exception for the shared
  append (shortcutCommands.ts precedent); status-line.test.ts stays at its
  accepted baseline — new tests live in footer.test.ts (800-line cap).
- Verification: tui-pi 264/264 + typecheck + oxlint; cli
  attach-model-option/attach-adapter/attach-client 74/74; shared module
  oxlint clean (4 pre-existing warnings elsewhere in the package);
  `architecture:check --changed` 0 new violations. Harness fragility
  found while verifying: running cli attach tests from inside a
  zcode-family agent session leaks ambient `ZCODE_SERVER_BIN` /
  `ZCODE_WORKSPACE_IDENTITY` env into the spawned-core path — the client
  resolves a different socket (identity hash), misses the fake core and
  spawns a doomed core. Pre-existing; tests pass with the vars stripped
  (`env -u ZCODE_SERVER_BIN -u ZCODE_WORKSPACE_IDENTITY …`). Not
  promoted; awaits merge + verification matrix.

### 2026-11-02 — review fix-pass on patch/shell-escape-aliases

Two independent subagent reviews (no blockers). Accepted + fixed:
- Noise stripping changed to a **stream-head cap** (known diagnostic lines
  prefixed with the shell name, at most 2 lines): the old full-text line filter
  silently ate user-output lines that looked like diagnostics (`!echo 'no job
  control in this shell'` dropped the line; with no spill it was lost
  entirely), contradicting the spec's "startup diagnostics" promise. Missing
  a strip on localized wording is cosmetic; the reverse is data loss.
- The 16 cases calling runShellCommand directly are unified on `CHAIN_ENV`
  (SHELL=""): previously they took the interactive branch depending on the
  runner's real rc, making greenness host-dependent.
- Added regressions: empty-string `$SHELL` fallback (covered by the old
  variant, lost in the port), diagnostic-looking lines surviving, spill keeps
  stream-head noise, `!!cmd` interactive alias + stays out of context; PATH
  test renamed (inherited PATH, not profile).
- Spec wording tightened: "full rc loading" → interactive rc (.zshrc/.bashrc,
  login rc not read); the P003 row gains a "non-executable" fallback
  condition.
Accepted as-is (on record): the noise regex is English-only (a localized miss
is cosmetic; with the cap in place a false strip is no longer possible);
`$SHELL` relative-path/basename substring matching is verbatim identical to
the old variant.
tui-pi 262/262, typecheck + oxlint clean.

### 2026-11-02 — review fix-pass on patch/footer-compact-gauge

Subagent review (no blockers; branch rebased onto the aliases fix-pass,
records SHAs repointed). Accepted + fixed:
- The third spec (the GLM compact window cap section of
  tui-attach-shared-core.md) still said "this cap does not change the footer
  ctx denominator" — in direct contradiction with this patch; rewritten to the
  M2.1 revised wording (sole predicate source @zcode/shared; footer/info-panel
  tightening is client-side).
- The parenthetical in compact/plan.md naming attach-compact-cap.ts the sole
  source now points to @zcode/shared (the original file is a re-export).
- "The trigger line falls in the ~87% warning zone" gains a qualifier: it
  holds when the window is known and ≥ cap; in the window-unknown cap-only
  branch the core falls back to a 200K default for a missing window, the
  ratio is lower, and it exists only before the first model_complete.
- The info panel ctx line renders `?/262000` when used is unknown (the old
  `0/262000` was fabricated; same convention as the footer `?/{win}`) + a
  regression; window-less GLM sessions thereby show the cap-only denominator.
- Added a provider-prefix negative case: `glm-labs/claude-x` is not capped
  (the predicate applies to the bare modelId after the prefix is stripped); a
  modelId containing slashes itself is recorded as a known limitation.
Accepted as-is: tui-pi's first value introduces the @zcode/shared barrel
(bundling is gated by the promotion matrix's bundle/no-plugin startup
checks); the status-line.test.ts 811 vs baseline 812 off-by-one is a
pre-existing state, not this patch.
tui-pi 265/265, typecheck + oxlint clean, `architecture:check --changed`
0 new violations.

### 2026-11-02 — merges + promotion of f1a0c45e (spill / aliases / footer gauge)

- Operator asked for merge + promotion; explicit permission for the merges
  to `main` (push not requested, none performed). Stack merged `--no-ff` in
  order: `aaec6bcf` (patch/shell-output-spill) → `22036063`
  (patch/shell-escape-aliases) → `f1a0c45e` (patch/footer-compact-gauge);
  the aliases/footer branches carried their review fix-passes rebased onto
  the previous merge. One conflict during the stack (both branches appended
  EOF sections to FORK.md) resolved keeping both sections; a stray `=======`
  marker from that resolution survived into main and is removed by this
  records commit.
- Verification battery on merged main, all green — details in
  [verification](docs/fork/verification.md): architecture 0 violations;
  tui-pi 265/265 + typecheck + oxlint; shared zcodeProtocol 85/85 (temp
  config — root vitest is pre-existing-broken, below); cli attach 74/74
  (env-stripped, below) + typecheck; turbo build 12/12 + `build:attach`;
  freshness greps on `dist` and frozen `dist-runtime`.
- `sh apps/zcode-cli/scripts/promote-piz.sh` from clean `main`.
- Unrelated pre-existing breakage surfaced while verifying, not introduced
  here: root `vitest.config.ts` references deleted
  `packages/zcode-cua/vitest.config.ts` (root vitest cannot run);
  zcode-family agent sessions leak ambient `ZCODE_*` env
  (`ZCODE_SERVER_BIN`, `ZCODE_WORKSPACE_IDENTITY`, …) into cli
  attach's spawned-core tests — pass with the vars stripped via `env -u`.
- Live-core notes: `session/setCompactContextWindow` is additive; a core
  still running the previous build answers `-32601` and the client treats
  it as a silent no-op (unit-tested). Live cores keep the old footer
  denominator + non-interactive `!` resolution until the next `piz` launch
  against a restarted core — do not restart live cores. Not exercised live
  (unverified): a real `!gs` in a piz session, the footer `%/262k (auto)`
  gauge in a live GLM session, auto-compact firing at ~262K; wire and
  display paths are test-verified end-to-end only.

### 2026-11-02 — merges + promotion of 5f36e28b (exit-resume hint + auth-failure diagnostics)

- Operator: "merge and promote", then "include it and promote" for a
  concurrently built `patch/auth-failure-diagnostics`. Both merged `--no-ff`
  into `main`: `74883fe1` (patch/exit-resume-hint: feature `40e25506`,
  review fix-pass `c47d1e63`, cli suite stability `6e16e0ce`) and
  `5f36e28b` (`3cf8e1ff`, builder report in operator message). No conflicts;
  the checkout was briefly occupied by the auth branch mid-battery — promote
  gate refused as designed, waited for the builder to commit, then proceeded.
- Review: two independent subagent reviews of the exit-resume hint (no
  blockers); accepted+fixed spec corrections and harness stdout sinks,
  accepted-as-is items recorded in the spec section.
- Battery on final main, all green — details in
  [verification](docs/fork/verification.md): architecture 0; root
  typecheck + lint (96 baseline); CLI turbo typecheck 34/34; CLI lint
  0/71/13; cli suite 620/620 + attach-resume-target 11/11 (extended
  env-stripping list); adapters vitest 2275 passed with 16 load-flaky
  failures → green in single-file isolation (documented class); fresh dist
  pair + `build:attach`; freshness greps on `dist` and frozen
  `dist-runtime` (hint string, auth fields, compact cap).
- Suite-stability note: the long-standing "3 known pre-existing failures"
  set (build.test.mjs clientOnly deep-equal + 2 SEA asset tests) is fixed
  by `6e16e0ce`; future batteries should expect a green cli suite instead.
- `sh apps/zcode-cli/scripts/promote-piz.sh` from clean `main`.
- Installed-pair smoke (real `piz`, util-linux `script` pty, scratch ws +
  isolated `ZCODE_DATA_BASE_DIR`): boot → double Ctrl-C → exit 0 with the
  hint printing `piz --resume sess_46a36f22…`; ran the printed command
  verbatim → exit 0, same id re-hinted (resume bound the persisted session);
  scratch core killed via its own pid file after `/proc/<pid>/cwd` check;
  operator's live cores/clients untouched.
- Live-core notes: the hint is client-side (attach-command) — effective on
  the next `piz` launch, no core restart needed; the auth-failure payload
  is core-side (model runner) — a live core keeps the previous logging
  until the next core start; do not restart live cores. Not exercised live
  (unverified): the hint after a real model turn, the monolith
  `zcode attach` hint wording (unit-tested only), and the auth payload
  against a real 401/403 (redaction test-verified only). Full acceptance
  gate (signing, allowance evidence, Ctrl-C signal path, memory matrix)
  unchanged.


### 2026-11-02 — upstream sync 3.17.1 (sync/2026-10-30-a60ba6a7)

- Base `3c5b2276` → `a60ba6a7` ("chore: sync ZCode source", 2026-10-30;
  desktop 3.17.1 / CLI 0.17.1; 5,231 files, +216k/−611k — ~1,990 deleted
  files are the upstream app-unit-test retirement; CLI/CUA suites keep
  theirs). Two merge commits on the branch: upstream merge `7d0aecb3`, then
  `1ce50ce3` reconciling parallel fork work that landed on `main`
  (`610d1fd3`: shell spill/aliases, footer compact gauge, exit-resume hint,
  auth-failure diagnostics) after the branch was cut.
- Upstream merge: 12 unmerged paths (11 content + 1 modify/delete). Fork
  rule handled `.agents/skills/e2e-case-lifecycle` (stay deleted);
  `packages/shared/test/zcodeProtocol.test.ts` kept fork-side (upstream
  retired it; it is P004's protocol-schema regression suite). Content
  resolutions of note:
  - `verification-policy.ts`: kept the real implementation, adopted
    upstream's two signature changes — `readValidatedRequestVerificationConfig`
    (delegates to our validating reader) and the 2-arg
    `requiresRequestVerification` (start-plan + config.enabled/skipModelRequest
    semantics, falls back to `requestVerificationInteractionAvailable=false`).
    The start-plan fail-closed stance moved into the Host flow
    (zcodeAgentService fails closed on invalid/missing config); signing doc
    updated. Upstream's kept `contract.test.ts` passes against our impl.
  - `zcode-protocol-entrypoint.ts`: official command endpoint, MCP node
    fallback and `sessionDataFiles` reintegrated into the per-connection
    lifecycle the auto-merge silently dropped; the endpoint's auth context
    follows `latestProtocolServer` (same owner as the MCP auth port);
    stateless `sessionDataFiles` shared across connection servers.
  - `server-types.ts` `requireSession`: sync claim (`claimDetachedSession`)
    runs BEFORE upstream's lifecycle readiness guard — the guard treats
    unclaimed/foreign sessions as `unloaded` and would reject reconnect
    resume-adoption.
  - `server-operations.ts`: upstream's register-before-subscribe +
    late-callback guard composed with the fork's `ownerContext` event
    fanout; `activateSessionForResume` gained a pre-lifecycle active-record
    fast path because lifecycle `initialize` short-circuits ready sessions
    and was silently dropping resume `compactContextWindow` on active
    records (caught by the compact-cap regression).
  - `browser-control-broker.ts`: upstream's `childSessionParents` value
    shape (`{parentSessionId}`) + fork's claimed-record lookup;
    `session-resident-pool.ts` keeps both new methods
    (`isDeactivationInFlight`, `operationCount`).
  - `AGENTS.md`/`00-tool-change-chain.md`/`architecture-policy.yaml`/
    `cli/package.json`: fork guide kept; both doc sections kept; both
    baseline-entry sets kept; test lists composed.
- Root vitest now uses the explicit `engineering-test-files.json` manifest
  (test retirement). Fork seam: added 4 entries (shared
  `zcodeProtocol.test.ts`, `usageCodingPlanQuotaSchema.test.ts`,
  `app-server-attach` + `request-security-edition` contract tests) so the
  protocol/signing regressions keep a `pnpm test` lane.
- Follow-ups fixed during verification: `tui-pi/tests/status-line.test.ts`
  import compaction (upstream's refreshed architecture checker counts it
  over the 800-line cap; 811→798, identical coverage);
  `attach-binary.smoke.test.ts` poll now requires the rendered mode token —
  the old workspace-substring condition matched `script`'s command echo and
  exited before the first frame (the 3.17.1 core boots to first frame later
  than its pid-file self-registration; manual pty boot verified the full
  banner/footer/quota-diagnostic render).
- Battery on the final combined tree, all green unless stated: root
  typecheck; CLI typecheck 36/36 (workspace grew 34→36); root lint 0
  errors/83 warnings; CLI lint 0/74/7; `architecture:check --changed` 0;
  adapters signing 13/13 + runner-status-fanout (auth payload) 9/9;
  bootstrap socket-listener+zcode-protocol 138/138, quota+cold-resume
  132/132, session-lifecycle/session-data 21/21; shared engineering set
  95/95 (incl. upstream's new verification contract test); tui-pi 265/265
  with a cwd caveat (4 footer/flush fixtures cannot fit this worktree's
  73-col path at width 80 — pass from a short cwd; the pty test needs the
  package cwd; sources unchanged by the sync); CLI suite **620/620 exit 0**
  (main's stability fixes now included). Fresh dist pair + `build:attach`;
  freshness greps: compactContextWindow ×11/×6, createOfficialCommandEndpoint
  ×2, exit-resume hint ×1, providerResponseBody ×2.
- Not exercised live (unverified): real model turn / signing against the
  live provider / allowance evidence / Ctrl-C signal path / memory matrix
  (full acceptance gate unchanged and still open); `piz` still runs the
  158a31d2-promoted pair — promotion from `main` is a separate operator
  decision after this branch merges.

### 2026-11-03 — selected test runs (patch/fork-test-runner)

- New fork-owned `apps/zcode-cli/scripts/fork-tests.mjs` (+ `fork-tests.test.mjs`).
  On patch branches it runs only the tests reachable from what changed. Turbo
  `...[merge-base]` picks the packages, and vitest `--changed` narrows to the
  test files that import changed code. Signing and socket-listener always run.
  `--full` is for sync branches and pre-promote. Upstream tests are selected,
  never skipped or deleted: that would add sync conflicts and blind sync gates.
- Each run strips the session env and puts TMPDIR on tmpfs (65k-row SQLite
  fixture: 23s vs 19 min idle on btrfs). Failing files get a solo rerun, and a
  pass on rerun is reported as FLAKY. Results are classified against
  [known-test-failures.txt](docs/fork/known-test-failures.txt), seeded with
  26 bootstrap failures that main already has (plugin/skill bundle class,
  cause not investigated). cli without a built `dist/` is reported NOT RUN,
  never pass. Root-workspace changes are reported NOT COVERED.
- Policy and measurements: [verification.md](docs/fork/verification.md)
  "Selected vs full runs".

### 2026-11-03 — merges + promotion of e37ed9d9 (session health + lean test gates)

- Operator asked to merge and promote `patch/session-startup-health`.
  Merged `--no-ff` as `9abdd086`: draft-safe `session/subagents` reads,
  trusted no-plugin command-discovery gating before bundled asset work,
  and exact numeric usage counters in diagnostic logs. While verification
  ran, `patch/lean-test-gates` was merged on top as `a8254e2a` in the shared
  checkout; promotion therefore used current clean `main`, not a reset.
- A full-suite regression exposed a test-scope error in the new no-plugin
  case: project config intentionally strips `plugins.enabled`. Fixed on
  `main` as `e37ed9d9` by disabling plugins through user config; the trusted
  `noPlugins` override still wins over an enabled user config.
- Battery and installed-pair smoke are recorded in
  [verification](docs/fork/verification.md) and the
  [session-health report](docs/fork/reports/2026-11-03-session-health.md).
  `promote-piz.sh` ran from clean `main` at `e37ed9d9`; no push, wrapper
  change, live-core restart, model turn, signing/allowance proof, or
  latency measurement was performed.

### 2026-11-03 — worktree and branch cleanup (operator-requested)

- The canonical checkout went back to `main` (`81ac3ef8`, ahead 17 of
  `origin/main`); it had been sitting on the merged `patch/lean-test-gates`.
  The auxiliary clean-main checkout `/home/daniel/build/piz-promote-main` is
  gone, so `promote-piz.sh` now runs from this checkout — the gate only needs
  HEAD `main` plus a clean tracked tree, no fixed path.
- Removed worktrees, each clean with no untracked work (only regenerable
  `node_modules`/`dist`/`.turbo` ignored artifacts): `piz-promote-main`,
  `piz-session-health` (`patch/session-startup-health`),
  `sync-2026-10-30-a60ba6a7`, and the herdr worktrees
  `worktree-brave-cloud-bd48` / `worktree-lucky-valley-dbbc` — 17.4 GB of
  content per `du`. On btrfs the real gain is smaller (df: 368→366 GB used,
  ~2 GB) because worktree checkouts share extents.
- Kept `~/.herdr/worktrees/piz/worktree-lucky-harbor-d8a4`: a live agent
  session (`claude` plus running test processes) on the unmerged
  `lead-sidekick`. Its branch tip also moved during this cleanup
  (`39c2e2b2`→`44f8c013`) — another reason not to touch it.
- Deleted the 18 branches already merged into `main`. Their tips stay
  reachable from `main` and can be restored with `git branch <name> <sha>`:
  `patch/attach-v4-review-fixes` `386a28a2`, `patch/auth-failure-diagnostics`
  `3cf8e1ff`, `patch/compact-context-window` `bdb5e953`,
  `patch/exit-resume-hint` `6e16e0ce`, `patch/footer-compact-gauge`
  `7859ed1a`, `patch/footer-path-top-left` `c7bb87c1`,
  `patch/fork-test-runner` `4e36102f`, `patch/lean-test-gates` `bdf71561`,
  `patch/quota-footer-rightzone` `35a2fe58`, `patch/resume-session-picker`
  `5c93677f`, `patch/session-startup-health` `701aa0ef`,
  `patch/shell-escape-aliases` `b5c1a799`, `patch/shell-output-spill`
  `9ffe0ba5`, `patch/subagent-sendmessage-queue` `894c2b98`,
  `sync/2026-10-30-a60ba6a7` `74f14afb`, `worktree/brave-cloud-bd48`
  `8e044b18`, `worktree/lucky-harbor-d8a4` `9bce3ae5`,
  `worktree/lucky-valley-dbbc` `610d1fd3`.
- Retained because unmerged: `feat/allowance-herdr` (parked standalone
  allowance reference) and `lead-sidekick` / `patch/lead-sidekick-spec`.
  No force delete was used (`git branch -d` refuses unmerged refs), nothing was
  pushed, and no wrapper, live core or installed pair was touched. Branch names
  in this log and in `docs/fork/*` are now historical labels, not live refs.

### 2026-11-07 — merge + promotion of a68e1a1d (short --model names)

- Operator: "merge and promote". `patch/short-model-aliases` merged `--no-ff`
  as `a68e1a1d`: bare `--model` names are case-insensitive (`glm-5.3` → the
  catalog's `GLM-5.3`), prefer the session's current provider on ambiguity,
  and accept a quoted `$effort` suffix validated against catalog levels;
  full refs pass through, other ambiguity still fails before TUI startup.
  Builder + piz subagent review on the branch (`7a31c5e5`, `b95b575f`, no
  actionable findings); report
  [2026-11-07-short-model-aliases.md](docs/fork/reports/2026-11-07-short-model-aliases.md).
- Gate, installed-pair smoke and a shared-checkout contention note (an ACP
  worker landed `patch/acp-reasoning-effort` `99e5646d` in the same checkout
  mid-battery; promotion was rebuilt from clean `main` and grep-verified free
  of that branch's code) are recorded in
  [verification](docs/fork/verification.md) "Promotion a68e1a1d". That ACP
  branch is merged nowhere and not promoted — its merge is a separate
  operator decision.
- Environment lesson: T3 Code AppImage mounts (`/tmp/.mount_t3code*`) on PATH
  break `mise` 2026.11.0 (`t3code.AppImage is not a valid shim`); run
  build/test commands from T3 with those PATH entries stripped.

### 2026-11-07 — merge + promotion of a2e129f4 (ACP reasoning effort)

- Operator: review, then fix + merge + promote. Review in
  [report](docs/fork/reports/2026-11-07-acp-effort-discovery.md); finding 1
  (blank `currentValue`) fixed on the branch (`366d2504`); findings 2–3 open.
- `--promote-gate` exit 0: only the 2 known failures; cli 692/692 node tests,
  incl. the 10 new effort tests.
- First promote copied a stale 20:31 `dist/` without the change, stamped
  `a2e129f4`. Rebuilt (`pnpm --dir apps/zcode-cli build` + `build:attach`),
  promoted again; `dist-runtime/zcode{,-attach}.cjs` grep-verified to carry
  the effort option. Lesson recorded in AGENTS.md.
- Not done: live T3 check (option visible, set works, model-switch finding 2).
  No push, no core restart.

### 2026-11-07 — merge + promotion of a971df4e (ACP effort sync)

- Operator: fix review findings 2–3 with Sonnet. Builder: Claude Sonnet 5.5
  (`259cafd6`); lead review fix `c7cf871e`.
- Finding 2: not a bug (code trace, not live): `setModel` resolves the target
  model's default level (`command-center/handlers/model.ts`), core stores it,
  and `session-mapper.ts` drops unsupported `thoughtLevel.current`.
- Finding 3 fixed: attach `mergeSettings` emits `ModelSelected` on effort-only
  changes; ACP pushes `config_option_update` except during its own
  `set_config_option`. Lead review caught a TUI regression (event lacked
  `options.reasoningLevel` → terminal effort display reset); fixed with test.
- cli tsc + oxlint clean; promote gate exit 0 (2 known failures); built
  before promoting, dist-runtime grep-verified. No live T3 check yet.

### 2026-11-07 — upstream sync 3.17.2 (sync/2026-11-07-a9fe401e)

- Base `a60ba6a7` → `a9fe401e` ("chore: sync ZCode source v3.17.2",
  2026-11-03; desktop 3.17.2 / CLI 0.17.2; 203 files, +9,635/−1,472 — an
  order of magnitude smaller than the 3.17.1 dump). `upstream/main` was
  already fetched locally; zero network was used for the sync itself.
- Merge `0f56f297`: exactly one content conflict,
  `bootstrap/tests/protocol-slash-commands.test.ts` (import block) — fork's
  no-plugin discovery regression imports (`vi`, `plugins`,
  `listZCodeCustomCommands`) kept, upstream's dropped
  `ExecutionPort/ExecutionResult` import adopted (its only uses were the old
  shell-expansion test upstream replaced). No fork-deleted-path conflicts
  (rule not triggered). Nothing references the upstream-deleted
  `custom-command-shell-expansion.ts`.
- Seam review (auto-merge ≠ proof): manifests composed (engineering-test-files
  fork entries + upstream's desktop-prune entry; architecture-policy fork
  `compact-context-window-shared-append` exception + upstream additions);
  v4 gateway/bridge workspace threading composes with the fork's v4 send path
  and first-persistence admission; P001 signing untouched by this sync
  (no verification-policy/agent-service signing hunks);
  `compact-active.ts` reminder rework does not touch the cap predicate;
  `00-tool-change-chain.md` fork sections preserved (0 removals);
  noPlugins gating lives in untouched `custom-commands.ts`.
- **Gap found + fixed (`bcde55fd`):** upstream 3.17.2 validates
  restore-with-workspace session lineage even for ready runtimes inside
  lifecycle `initialize`/`ensureReady` (`validateSessionActivationWorkspace`,
  `sessionLifecycleWorkspace` capability). The fork's
  `activateSessionForResume` active-record fast path (3.17.1, kept so resume
  `compactContextWindow` is not dropped by the ready short-circuit) returned
  before `initialize` and bypassed the new check — a wrong-workspace
  `session/resume` could adopt another workspace's active record and write
  its cap. The fast path now validates first (mismatch →
  `project.session-lineage-invalid`, no cap write; workspace absent stays
  passthrough). Spec: tui-attach-shared-core.md "GLM compact window cap".
  Regression `bootstrap/tests/resume-active-lineage.test.ts` — mismatch
  cases verified red without the fix, green with it (4/4).
- Patch inventory: P001–P006 and the later carried behaviors all retained;
  no upstream retirement (signing, tui/tui-pi, attach client, ACP lane
  untouched by the diff). No new P-rows needed.
- Battery on the branch tip, all green unless stated: root typecheck; CLI
  turbo typecheck 36/36; `architecture:check --changed` — **caveat:** origin
  now exists and sits behind main (`c2d393f7`), so the checker's
  merge-base swept in older fork work: 1 violation,
  `cli/src/attach/attach-session.ts` 813/800 lines — pre-existing on main
  via `c7cf871e`, not from this branch; branch's own files add 0. Root lint
  0 errors/84 warnings (baseline 83; +1 from upstream's new files). CLI lint
  0/74/7 via the recorded `npm_execpath` workaround. `fork-tests.mjs --full`:
  13,521 vitest results, exit 0 — only the 2 known re-baselined failures
  (fail on main too), flaky set passed on solo rerun (22 rerun batches);
  cli node tests 695/695, tui-pi 270/270; seam files
  (resume-active-lineage, protocol-slash-commands, session-resident-pool,
  v4-cold-resume) ran in-suite and passed. Turbo build 26/26 +
  `build:attach`; freshness greps on fresh dist:
  `sessionLifecycleWorkspace` ×2/×1, `session-lineage-invalid` ×3 (core
  only, correct), `validateSessionActivationWorkspace` ×3,
  `compactContextWindow` ×11/×6.
- Contention: an ACP-session commit `c455443b` (FORK.md promotion record for
  `a971df4e`, Claude Opus 5.5) landed on this sync branch mid-flight between
  the merge and the fix — docs-only, correct content, rides the eventual
  merge; no history rewrite.
- UPSTREAM advanced to `a9fe401e`; origin row above corrected to reality
  (push enabled, origin/main behind). Not exercised live (unverified): real
  model turn, signing/allowance evidence, lineage rejection against a live
  core — full acceptance gate unchanged and still open. Not merged to main,
  not promoted; both are operator decisions.

### 2026-11-08 — subagent review of sync/2026-11-07-a9fe401e

Three independent read-only reviewers (no tests run): merge seams (19
both-sides-changed files), the bcde55fd lineage fix (all activation paths
mapped), fork-behavior preservation (10 must-keeps). Consensus:
**0 blockers, 0 fix-before-merge on the branch tip; fit to merge.**
- Merge review independently re-found the fast-path lineage bypass as the
  single semantic defect of merge commit 0f56f297 — already fixed by
  bcde55fd on-branch; every other seam composed as designed (incl.
  protocol-slash-commands resolution, server-operations adoption/fanout,
  v4-bridge admission, session-facade quota facade, manifests).
- Lineage-fix review: validate-before-mutation ordering, error shape, and
  legacy passthrough match upstream exactly; no explicit-workspace path
  bypasses validation; tests genuinely pin the seam.
- Preservation review: all 10 areas SURVIVED (signing byte-identical,
  v4 send, compact cap, attach surface, tui/tui-pi, ACP effort, no-plugin
  gate, P005, fork-deleted paths still gone).
- LATER (not filed anywhere yet, operator's call): op-level resume test
  through the real JSON-RPC wrapper; `remoteSessionId`-only mismatch
  case; 3.17.1-era notes — fast path ignores lifecycle state in the
  mid-stop window, adoption validates against persisted not live
  workspace facts, fast-path rejection records no lifecycle lastError;
  untracked `apps/zcode-cli/packages/adapters/backup/` should be trashed
  before promotion hygiene; pre-existing attach-session.ts 813/800
  architecture violation from `c7cf871e` lives on main.

Made by GLM-5.3 via ZCode; operator brief: review the 3.17.2 sync with subagents.

### 2026-11-08 — OSC 7501 program status reporting (patch/osc7501-status)

- Operator brief: "piz reports status through OSC 7501"
  ([mitchellh.com/writing/program-status-osc7501](https://mitchellh.com/writing/program-status-osc7501)).
  The piz attach client reports the lifecycle in-band over the terminal via
  `ESC ] 7501 ; … ESC \`: idle (bind/rebind/user cancel), working
  (turn_started), done (turn_complete success), blocked
  (kind=permission/question, while the interaction panel renders), error
  (turn_error, `error_*` resultType, spawn failure); a normal exit emits idle
  first, then prints the exit resume hint. Spec first (tui-attach-shared-core.md
  "OSC 7501 program status reporting" + a root GLOSSARY entry).
- The implementation makes the same ruling as the herdr reporter (state
  ownership lives in the session event stream + interaction routing; the
  reporter only translates): new `osc-status-reporter.ts` (in-band bytes are
  neither dropped nor reordered → no retries/heartbeats, (state,kind,msg)
  dedup, msg truncated to 160 chars then base64, one-shot disable on write
  failure); `AttachRuntime` gains an optional `interactionStatus` port
  (routePermission/routeUserInput wrap serveInteraction — the truth of blocked
  lives in panel rendering, not the permission_requested event, and
  auto-answers that never rendered don't count); attach-command activates only
  on the piz entry + `ctx.stdout.isTTY`, zero bytes on the monolith/pipe
  paths. The herdr execFile channel stays untouched (that is the only path
  herdr currently recognizes).
- Verification: cli **709/709 + attach-resume-target 11/11** (fork-tests
  selected, all green); adapters signing 13/13; bootstrap socket-listener 4/4;
  cli `tsc --noEmit` 0 errors, oxlint 0/0; `architecture:check --changed --base
  a971df4e` 0 violations. Real pty smoke (util-linux `script` + isolated
  ZCODE_DATA_BASE_DIR + real core spawn): bind idle bytes land on the terminal
  stream, and after a double Ctrl-C with a clean exit 0 the exit idle precedes
  the resume hint (new regression `attach-binary.smoke.test.ts` second case).
- New-worktree bootstrap lesson (this branch was completed on a fresh
  worktree): run only the root `pnpm install --frozen-lockfile` (the docs
  already state that nested installs fail); a mid-run failure of the
  `--dir apps/zcode-cli` install **corrupts package-level links**
  (contracts/node_modules loses zod → tui-pi tsc reports implicit-any false
  errors); a frozen reinstall fixes it, and root TS 6.0.2 needs no 5.9.3
  shadowing. The SEA asset tests additionally need the root `packages/shared`,
  `packages/model-option-map` dist and the `@zcode/node-repl-host`,
  `@zcode/browser-use-plugin` builds; a fresh worktree missing those outputs
  has 3 SEA tests red (clean main is red the same way — environmental).
  `architecture:check`'s default origin/main base is the fork line in this
  repo and misreports attach-session.ts's 813 lines as new — pass an explicit
  `--base <branch point>`.
- Not exercised live (unverified): working/done on a real GLM turn, blocked on
  a real approval/AskUserQuestion (the translation layer is covered by unit
  tests + routing tests, idle bytes by the pty smoke), Ghostty end-to-end
  badge rendering. Not promoted; awaits review + merge decision.
- Review fix-pass (two independent subagent reviews, no blockers; all findings
  fixed on the branch): (1) the reporter is fully silent after `finish` — the
  original implementation only unsubscribed from the event sink, and a late
  interaction settle/rebind inside the runtime.close() window could still
  overwrite the exit idle with a stale working (the `finished` gate sits at
  the emit layer and blocks the port, rebinds and events alike); (2) msg
  single-lining — newlines collapse to spaces and the 160 truncation now
  counts code points (no splitting surrogate pairs), aligning with the
  protocol and the spec's "single line" promise. Added regressions: wiring of
  the catch-path `finish("error")` (driven by --resume of an unknown session),
  the permission side's no-handler early return not triggering the port, the
  error half of the late-settle guard, astral truncation/newline-collapse byte
  regressions, and separate 45s budgets for the pty smoke boot and exit runs.
  Known limitations are recorded in the spec (concurrent panels, re-announce
  flicker during the grace period); spec erratum: `script` is a pty and emits
  as usual, not a "zero byte" path.

### 2026-11-08 — merge reviewed sync and OSC branches (no promotion)

- Operator authorized these two merges only; the ACP goal/dwf worktree had an
  active Herdr session and was left untouched.
- Merged `sync/2026-11-07-a9fe401e` at `5ae77e79` as `7d9fa0ca`, then
  `patch/osc7501-status` at `19ef618e` as `cfc84c03`, both `--no-ff`.
  The sole conflict was appended maintenance records in this file; kept both.
  Source changes needed no manual resolution.
- Combined-source checks: CLI 89/89, bootstrap lineage/socket 8/8, signing
  13/13; CLI typecheck passed; targeted lint 0 errors/7 warnings.
  Architecture still fails on unchanged `attach-session.ts` (814/800 by
  this invocation), also observed before merging; no baseline was widened.
- [Merge evidence and reproduction](docs/fork/reports/2026-11-08-sync-osc-merges.md).
  No build, promotion, network access, push, core restart or cleanup.
  Existing untracked adapters `backup/` left untouched.

### 2026-11-08 — /goal and /dwf over ACP (patch/acp-goal-dwf)

- Operator goal: "full support of `/goal` and `/dwf` over ACP". ACP clients have no
  command center, so these commands previously hit the model as literal text (P005)
  and never touched the goal state machine or the dwf journal.
- Spec first ([acp-frontend.md](docs/design/v2/acp-frontend.md) "Local slash
  commands"), then implementation: `session/prompt` intercepts `/goal`/`/target`/`/dwf`
  (same word-boundary parse as the TUI) and routes through core ops; core stays the
  single owner of goal wording/state and of dwf facts. Response text is emitted as one
  `agent_message_chunk`; goal `set`/`replace`/`resume` keeps the prompt request open
  until the first continuation turn settles — the settlement sink is armed BEFORE the
  `session/goal` op is sent (a fast-failing continuation would otherwise strand the
  prompt), and later goal-loop turns keep streaming as ordinary updates. All commands
  share the normal in-flight guard and cancellation path.
- `AttachSessionHandle` surface: new `goalCommand` and CommandCenterApp optional
  `listDynamicWorkflowRuns`/`resumeWorkflowRun` (wire body extracted to
  `attach-goal-dwf-ops.ts`); the dwf pair also unblocks `/dwf list`/`resume` on the
  attach TUI lane, which previously reported "not available in this client". The dwf
  engine gate is unchanged: the shared core fails closed, so default piz sessions
  truthfully list no runs; enabling the engine is a separate operator decision.
- `command-center/handlers/dwf.ts`: cancel-target decision extracted to pure
  `resolveDwfCancelTarget` + formatting helpers exported (single copy shared by TUI
  handler and ACP router; no behavior change — dwf-command tests untouched and green).
- Baseline: `architecture:baseline:update` recorded `attach-session.ts` at 855 lines
  (file was already 813 on main, over the 800 cap but invisible to `--changed` without
  `origin/main`; this change adds the three delegating methods, +41 net). The script
  wiped the pre-existing status-line.test.ts entry; it was restored by hand — check
  the baseline diff whenever this script is used.
- Verification (worktree, dev build only — installed `piz` pair NOT touched):
  `@zcode/cli` typecheck + oxlint 0/0; full cli suite **719/719** (new tests:
  acp-commands 11, acp-agent +9, attach-adapter +4; the dwf-command suite is
  untouched and green); `architecture:check --changed` 0 new; fork-tests selected:
  adapters signing 13/13, bootstrap socket-listener 4/4; `build:attach` 2.2 MB
  carries the new command surface and the thin gate holds (only the inherited
  comment mentions bootstrap/src). The first fork-tests pass reported 3 build-sea
  failures — this fresh worktree lacked generated assets (root
  `@zcode/shared`/`@zcode/model-option-map` dist, the browser-use-plugin bundle);
  building them turned build-sea to 42/42. Not exercised (unverified): live T3/Zed
  rendering of the command responses, a real goal continuation turn over ACP, and
  `/dwf` against a core with the engine enabled. Merge + promotion are separate
  operator decisions.

### 2026-11-08 — review fix pass on patch/acp-goal-dwf

- Two independent subagent reviews of 7b56f45a (semantics lane + wire/records
  lane) returned 1 blocker + shared fix-before-merge findings; verified in-tree
  before fixing:
  - **Blocker (fixed)**: `cancelBackgroundTask` sent `backgroundTaskId`, but
    `zcodeSessionCancelBackgroundTaskParamsSchema` is strict over
    `{sessionId, taskId}` — core would `-32602` every `/dwf cancel`. Now sends
    `taskId` and parses the result with the shared result schema; wire test
    asserts the exact params object.
  - **F2M (fixed)**: the goal settlement wait had no fallback — `startedTurn`
    is only a pre-check, a queued continuation can end empty-handed with no
    turn event, hanging the prompt forever. `watchTurnSettlement` now carries
    a no-turn-start backstop (default 30 s, injectable; disarmed by
    `turn_started(inputId)`). The deterministic `state.updated`-based
    alternative stays documented as a future option.
  - **F2M (fixed)**: `session/cancel` was dead during goal-loop turns 2..N
    (prompt already returned, no in-flight entry). Cancel with no active turn
    now falls back to `stopActiveTurn()` directly (core-side no-op when
    idle). Scoping is goal-lane only: cancelling a `/dwf` command never
    issues a v4 stop (would kill another client's turn).
  - Pause feedback: core returns an empty response for a successful pause;
    ACP clients have no goal panel, so the router synthesizes `Goal paused.`
    (TUI-lane wording).
  - A cancel landing after a local command's op already returned (dwf has no
    watch to depend on) now closes the prompt as `cancelled` instead of
    `end_turn`, via the turn's cancelled flag.
  - `available_commands_update` timer now checks a connection-closed flag set
    by the abort listener (abort does not set `connectionFailure`), so it
    cannot notify into a dead connection.
  - Resume-rejection word list derived from a new shared
    `workflowRunResumeRejectionReasonSchema` (mirror of contracts
    `DynamicWorkflowRunResumeErrorReason`) instead of a hand-copied set;
    `packages/shared` dist rebuilt.
  - Spec (acp-frontend.md) extended: backstop rule + why, pause synthesis,
    cancel coverage/scoping, resource-blocks-baked-into-args, response-banner
    ordering after streamed output, and `turn_error` → `end_turn` (no notice)
    divergence.
  - Baseline correction: the fingerprint hashes rule+file+line-count, so the
    855-line entry no longer matched the file at 863. Regenerated with
    `architecture:baseline:update -- --changed` (scoped update keeps
    out-of-closure entries). It legitimately dropped the status-line.test.ts
    entry — fork commit c38a2e3f had already shrunk that file to 799 lines;
    the earlier hand-restore had resurrected a stale entry.
- Deferred items fixed (operator-approved follow-up): reviewer-B's test-fake
  casts are narrowed — `runGoalCommand`/`runDwfCommand` params now declare the
  members they consume (`Pick<AttachSessionHandle, …>`), the stale whole-result
  cast in `runDwfCancel` is gone (the parsed member type already carries those
  fields), and the test fakes/overrides are typed against those `Pick`s so
  member names and signatures are checked instead of silenced. Two documented
  foundry casts remain per file (snapshot stub, `asEvent`) plus the two
  SDK-boundary `as never`s (elicitation client stub, negative wire-validation
  payload — the invalid shape is the point). Bootstrap's resume-rejection doc
  comment now lists `superseded`; the word list itself was already complete.
  Discovery: `packages/cli` tsconfig includes only `src/**` — test files are
  never typechecked (tsx strips types at run time), so test-type changes were
  verified with a throwaway tsc project over the two test files; that run
  caught a branded-`SessionId` slip the runtime passes straight through.
- Verification: shared dist rebuilt (`tsc -b`); cli typecheck + oxlint clean;
  affected suites re-run once each (acp-commands 14/14, acp-agent 29/29,
  attach-adapter 72/72 — first acp-agent draft self-deadlocked two new tests,
  fixed by emit-before-await ordering and releasing the hanging op before
  awaiting the prompt); `architecture:check --changed` 0 new (1 baselined);
  `build:attach` 2.2 MB carries the fix surface (`acp-goal-`, `Goal paused.`,
  cancelBackgroundTask) and the thin gate holds — only the inherited comment
  mentions bootstrap/src.

### 2026-11-08 — ACP merged; combined promotion blocked

- Operator authorized merge and promotion. Merged reviewed ACP tip `ce6850cd`
  into main as `17dbfcce`, preserving the existing sync/OSC merges and unrelated
  docs checkpoint `106c5998`. Kept both maintenance histories and both added
  test entries in the two merge conflicts; no source conflict resolution.
- Rebuilt root shared dependencies, CLI graph 26/26, and attach bundle. Checked
  feature markers, staged a matched pair outside the checkout, and preserved
  the prior installed pair. Typecheck 36/36 plus root shared and explicit ACP
  test-file typecheck passed; lint had no errors; architecture had 0 new
  violations (the ACP branch carries its reviewed attach-session baseline).
- **Not promoted:** the full promotion run's CLI package had 744/745 pass;
  the real PTY OSC smoke exited 130 rather than the required clean exit 0
  after double Ctrl-C. This is not a known-failure waiver. The verifier then
  hit its 900-second inactivity watchdog during core tests, leaving the
  remaining gate incomplete. No whole-suite retry, skip or baseline widening.
- [Evidence, retained artifacts, and remaining work](docs/fork/reports/2026-11-08-acp-promotion-blocked.md).
  Installed artifacts and existing cores are unchanged. No push or model call.

### 2026-11-08 — combined promotion completed

- Operator authorized checking ready branches, merging and promotion. Merged
  `patch/osc7501-smoke-gate` as `4caa31d5`: corrected PTY readiness detection
  and restored cooked terminal mode on exit. Independent diff review found
  no blockers. Older ACP review branches were already incorporated; the
  separate lead/sidekick experiment was not included.
- Preserved completed gate results and finished the remaining ten packages:
  no new failures. Fresh PTY smoke 2/2, tui-pi 271/271, tui 267/267, shared
  engineering 101/101, typechecks and changed-file lint passed; architecture
  had 0 new violations. Independent real-artifact checks confirmed terminal
  restoration, ACP local commands and no-plugin core startup.
- Promoted from clean main at `4caa31d5` with the official script; compared
  installed bundles and frozen frontends against tested outputs. Retained
  the previous pair for rollback. No push or live-core restart.
- [Evidence, verifier-brief corrections and remaining acceptance limits](docs/fork/reports/2026-11-08-combined-promotion-complete.md).

### 2026-11-08 — live ACP verification of promoted 4caa31d5 pair

- Note: the 2026-11-07 "a971df4e promotion" entry above was written before the
  promotion actually ran (it was refused; the checkout had moved to a sync
  branch). The effort code shipped in the operator's 4caa31d5 promotion instead.
- dist-runtime `PROMOTED_FROM` 4caa31d5 contains a971df4e; zcode-attach.cjs
  carries the effort option, own-change tracking and the TUI event fix.
- Live `piz acp` stdio smoke (initialize → session/new → set_config_option →
  close; no prompt, no model request) against the shared core:
  GLM-5.3 effort `max of [low,high,max]`; set `low` confirmed; `bogus`
  rejected ("Unsupported reasoning effort for the current model"); switch to
  GLM-5.3-Flash resets effort to that model's default `max` (finding-2 trace
  confirmed); no duplicate `config_option_update` on own changes.
- Not verified live: another client's effort change reaching T3 (finding 3);
  T3 UI rendering itself.

### 2026-11-15 — upstream sync 3.18.2 (sync/2026-11-15-fec97590)

- Base `b66c16d0` → `fec97590` ("chore: sync ZCode source v3.18.2",
  2026-11-13). Primary driver is issue #64: desktop 3.18.2 stores
  `~/.zcode/v2/credentials.json` values as `enc:v2:` ciphertext with an
  OS-keyring key; the fork CLI read them raw and logged the user out.
  Upstream ships `packages/shared/src/credential-security/` (system
  credential cipher + bridge) and the CLI-side integration.
- The merge was handed off as a written working tree (no MERGE_HEAD).
  Verification found the merge-write was incomplete beyond the 28 marked
  conflict files: ~710 upstream-changed/upstream-added paths under
  `packages/ui`, `packages/web`, `packages/zcode-server-cli`, `apps/dev-docs`
  and others had been left at fork content, empty, or absent. All were
  restored to upstream content (verified file-by-file against the
  `fec97590` blobs); `packages/ui/src/App.tsx` had been left as a 0-byte
  file. 749 `D` entries audited — all upstream deletions of fork-untouched
  files, none unexplained. Fork-deletion policy applied to the two paths
  the merge-write resurrected: `.agents/skills/ai-elements` and
  `.agents/skills/e2e-case-lifecycle` are deleted again.
- 28 conflicted files resolved by hand, both-sides intent kept unless
  noted. Highlights:
  - `adapters`/`bootstrap` auth: upstream's credential cipher is threaded
    through `auth-login.ts`, `zcode-protocol-entrypoint.ts` (official-MCP
    cipher bridge now follows the owner-tracked `latestProtocolServer`
    auth context — same owner the fork already used) and
    `server-operations.ts`; `LoginZCodeCliOptions` carries
    `credentialStore` through `startCliOAuthLoginFlow` to
    `completeCliOAuthLoginFlow` (upstream's pre-init guard capture lives
    at flow start).
  - `workspace-model-runtime.ts`: both propagations kept — fork
    `noPlugins` and upstream `workspaceKey`.
  - `server-operations.ts`: upstream's `mapSnapshotMessages` kept (it
    wraps the fork's `mapMessageWithParts` #52 fix — a superset); cold
    forward-read fallback, visible-message filtering, cursor validation
    and head pagination retained.
  - `core/src/subagent/runner.ts`: fork `takeUndeliveredMessages`/
    redelivery kept inside upstream's claim/terminal-state registry flow;
    the fork's restore-on-finalize-failure was dropped — upstream's
    committed-killed semantics makes resurrection break the executionId
    guard; artifact-write failure handling and background-only
    abort/notification kept.
  - TUI permission lifecycle moved to upstream's mount-time
    `registerPermissionRequester`/persistent `permissionBroker` in
    `tui-prompt-handler.ts`, `app-submit-controller.ts`, `app-submit.ts`,
    `app.tsx`, `types.ts`; fork's in-process `delivery:"queue"` rejection
    and `steer`→`steer_active_turn` mapping kept. The attach path
    (P004-owned) needed the same wiring: `mountPromptRequestPermission`
    on the attach handle + `registerPermissionRequester` on its prompt
    handler, with per-submit fallback preserved; tui-pi `app.ts` now
    registers/unregisters the requester at construct/dispose instead of
    passing the now-deleted `requestPermission` submit option.
  - `cli/scripts/build.mjs`: `@zcode/tui-pi` external kept, upstream
    `@napi-rs/keyring` external added.
  - `plugins.ts`: upstream async `resolveZCodePlugins` kept inside the
    fork's `config.plugins.enabled` no-plugins gate.
  - `AGENTS.md`: fork (English) side kept per policy.
  - i18n `en-US`/`zh-CN`/`types`: fork `connection` cluster + upstream
    `approval` cluster merged (missing `},` fixed in all three).
  - `architecture-policy.yaml`, `package.json`, `cli/package.json`,
    test manifests: union merges.
- `pnpm-lock.yaml` rebuilt surgically: upstream v3.18.2 lockfile as base
  + fork-only importers (`apps/zcode-cli/packages/tui-pi`), fork deps
  (`@agentclientprotocol/sdk`, `@zcode/tui-pi`, `zod` devDep on
  `packages/cli`, `node-forge ^1.4.1` on `packages/{desktop,server,services}`),
  fork overrides pin (`zod@>=4 <5: 4.6.5`), and 123 fork-only
  `packages:`/`snapshots:` entries (Sentry, OpenTelemetry extras, pi-tui,
  playwright-core, vitest 4, vite 8, typescript 6.0.3, …). Post-merge
  validation: YAML parses, every importer version resolves to a snapshot
  key, every merged `package.json` specifier matches its lockfile importer
  (the 18 remaining diffs are pre-existing upstream quirks — React
  override specifiers and the `packages/ui` peer — identical in
  upstream's own lockfile). `packages/web` gained `core-js` and
  `packages/zcode-server-cli` `@napi-rs/keyring` per upstream manifests.
- Patch dispositions:
  - P001 (signing/extra-usage): retained — request-security-edition and
    adapters signing untouched by conflicts; credential-read path now
    decrypts via upstream cipher.
  - P002 (TUI projection/transcript): retained — tui merged with upstream
    permission-broker lifecycle, fork queue/steer semantics kept.
  - P003 (tui-pi/shell escape): retained — tui-pi seam adapted to the
    broker registration model.
  - P004 (shared core/attach/socket/no-plugins): retained — socket
    listener, attach option-builder broker wiring, no-plugin gate and
    `standalone` account source all preserved.
  - P005 (unresolved-slash forward): retained — prompt-handler prompt
    routing unchanged.
  - P006-adjacent (ACP frontend): retained — ACP command routing not
    touched by conflicts.
- Credential audit for #64: the only `credentials.json` file read in CLI
  code is `readRawCredentialRecord` inside
  `adapters/src/auth/shared-credentials.ts` — every value passes
  `cipher.decrypt` (`createSystemCredentialCipher`, `enc:v2:` handled
  upstream). All `oauth:zai:access_token` consumers go through
  `SharedZCodeCredentialStore` (`load`/`loadMany`) or the services-side
  `credentialService` (its own `createSystemCredentialCipher`). No raw
  bypass found.
- Open problems / unverified:
  - No local builds/typecheck/lint/tests run (repo rule: CI only; this
    sync ran on the sidekick lane without toolchain). The attach-side
    permission-broker addition and the tui-pi register/dispose lifecycle
    are type-correct on inspection but compiler-unverified — CI is the
    first gate.
  - `enc:v2:` decryption not exercised against a real keyring/desktop
    credential file; verified by code-path audit only.
  - `git merge-tree` self-check used for both-changed files; two files
    (`scripts/engineering-test-files.json`, `third-party/copied-components.json`,
    `pnpm-lock.yaml`) were union-merged manually — `merge-file` output
    was verified-equivalent or intentionally different.
  - `pnpm-lock.yaml` not verified against `pnpm install
    --frozen-lockfile` locally; the structural checks above are the
    pre-CI evidence.

### 2026-11-16 — Z.AI business token shared with Desktop (patch/zai-business-token)

- Issue #71: Z.AI OAuth login exchanges the raw OAuth token once, before
  credential persistence, and stores the returned business token under
  `oauth:zai:access_token`, matching Desktop 3.18.2. The project-token resolver
  now treats that stored value as the business token and sends it directly to
  downstream project-token requests; BigModel remains unchanged.
- There is no migration for older piz credentials that contain the raw OAuth
  token. Re-run `/login zai-coding-plan` if downstream authentication fails.
- Regression coverage: login with stub HTTP asserts the raw token is exchanged
  and only the business token is persisted; resolver coverage asserts no login
  exchange and verifies downstream Authorization uses the stored token;
  BigModel resolver coverage remains in place.
- Build, typecheck, lint, tests, push, draft PR and CI are pending; repository
  policy keeps those verification commands in CI.
- Later: merged as PR #72 (`2dd6f16a`) with ci green; that cycle's promotion
  installed the `2dd6f16a` pair (see the promotion entry below).
- Superseded 2026-12-07: upstream 4.2.0 makes the same exchange at login
  (`exchangeZaiBusinessToken`) and deletes its own token cache, so the fork's
  #71 code and its tests are retired. See the 2026-12-07 sync entry.

### 2026-11-16 — promotion of 78d9ba69 (docs/test-only restamp, CI artifact)

- Operator: "promote HEAD". HEAD = main = origin/main = `78d9ba69`; the only
  branches not merged into main remain `feat/allowance-herdr` (parked) and
  `lead-sidekick` (experiment). Range from the promoted `2dd6f16a`:
  `AGENTS.md` post-promote deps note (#75), oauth spec §8 fix (#74/#77) and
  cli spawn-marker test fixes (#73/#76) — docs and tests only, no shipped
  code and no lockfile change (no post-promote `pnpm install` needed;
  `core.hooksPath` verified unset).
- First ci run on the sha (43804211371) failed one test: adapters
  `exec.test.ts :: keeps Bash descendant enumeration out of generic argv
  cancellation`, timeout at 5006 ms while three concurrent full suites shared
  the Blacksmith runner capacity. The identical adapters tree passed the full
  tier in both sibling runs (`b39214dc`, `ece320ae`) and the range touches no
  adapters code — classified load flake, not a regression. Rerun of the
  failed job completed green; that success (and its artifact upload) is the
  gate evidence. Harness lesson: piping `gh run watch --exit-status` through
  `tail` masks the exit status — the first attempt's failure was only caught
  on the follow-up `gh run view`.
- `promote-piz-from-ci.sh` from clean main installed artifact
  `dist-runtime-78d9ba69a73ab6516e1b7fcfa0aec9a9e02f1bc0` (run 43804211371);
  `PROMOTED_FROM` verified, `piz --version` → 0.17.2, tree still clean.
  Previous pair retained at `~/piz-dist-runtime-rollback/2dd6f16a`. No push,
  no live-core restart, no model call; the delta ships no behavior change —
  the promotion restamps `PROMOTED_FROM` so the next `--promote-gate` diffs
  from the right base.

Made by GLM-5.3 via ZCode; operator brief: promote HEAD after confirming it
carries all patches.

### 2026-11-16 — ci runner-minute cuts (fix/skip-core-client-main-builds, #81)

- Operator flagged Blacksmith waste after the 78d9ba69 promotion context
  (screenshot: 1,490/3,000 free 2vCPU-min at day 16/30; 88 jobs) and named
  the direction by renaming this worktree's branch. Three cuts in
  `.github/workflows/ci.yml`, no check removed from any push:
  - `dist-runtime` assemble+upload now runs **only on manual dispatch** —
    push runs (main included) built sha-keyed pairs that only
    `promote-piz-from-ci.sh` can install, so everything between promotions
    was never used. Promotion flow: dispatch the workflow on main HEAD,
    then promote-from-ci (verification.md CI section updated).
  - `concurrency` group per ref with cancel-in-progress — superseded runs
    on a branch no longer run to completion.
  - actions/cache for `apps/zcode-cli/.turbo` + `**/*.tsbuildinfo` — every
    push rebuilt unchanged packages cold; turbo and tsc revalidate by
    content hash, so a stale restore recomputes.
- Docs only besides the workflow; no shipped code, no promotion, no
  live-core contact.
- Evidence, first run `43937354945` (push, `98538733`): all steps green;
  `Assemble dist-runtime` + `Upload dist-runtime artifact` **skipped** as
  designed; buildstate cache cold (first run) and **saved** post-run
  (`buildstate-Linux-98538733…`, 39 MB payload); pnpm store restored from
  an 855 MB hit; turbo build ran 26/26 tasks `cache miss` (genuinely cold,
  ~1 min of the ~3.9 min job — "dominant cost" wording from the first
  draft was wrong and is dropped); selected fork-tests correctly ran only
  the 2 always-run suites (17 tests) with `ci.yml` reported NOT COVERED.
  Caches live in Blacksmith's transparent cache layer, not the GitHub
  caches API (`total_count: 0` there is expected).
- Follow-up run `43939000283` (`52148df8`) **failed** and proved the
  cross-run restore works — restored `*.tsbuildinfo` without the root
  `tsc -b` dist outputs it describes, so tsc assumed projects were built
  and errored `TS6305` on `packages/shared/test/fixtures/fake-relay-v2.ts`.
  Introduced by this branch; fixed on it: the cache now holds only
  `apps/zcode-cli/.turbo` (turbo replays outputs together with its cache),
  and the key prefix `turbo-` deliberately severs the poisoned
  `buildstate-` entries. `*.tsbuildinfo` stays out — lesson recorded in
  ci.yml (Chinese bug-comment rule) and verification.md.

### 2026-11-16 — promotion of 92c8c465 (ACP image input + ci cuts, CI artifact)

- Operator: "can you promote head?". HEAD = main = origin/main =
  `92c8c465`. Range from the promoted `78d9ba69`:
  `patch/acp-image-input` (#80, `08bc4d77` forwards ACP image prompts
  through shared-core attachments — the only shipped-code change) and
  `fix/skip-core-client-main-builds` (#82: dispatch-only dist-runtime
  artifact, per-ref concurrency cancel, turbo cache; docs otherwise).
  No lockfile/manifest change — no post-promote `pnpm install` needed;
  `core.hooksPath` verified unset.
- Dispatch run `43942275993` on main HEAD went green first pass — all
  checks plus the selected and `--full` fork-test tiers; the artifact
  it uploaded is the gate evidence. The superseded push run
  `43941174597` was cancelled by the per-ref concurrency group, as
  designed (a dispatch is a superset: same checks + the artifact steps).
- `promote-piz-from-ci.sh` from clean main installed
  `dist-runtime-92c8c465054a5a6737a1894d3e0de865d6b120c3`; `PROMOTED_FROM`
  verified, `piz --version` → 0.17.2, tree still clean. Previous pair
  retained at `~/piz-dist-runtime-rollback/78d9ba69`.
  `release/promote-head` fast-forwarded to `92c8c465`. No push, no
  live-core restart, no model call.

### 2026-11-16 — ACP plan approval promotion, reusing the tested CI artifact

- Operator authorized merge/promotion of #84, then rejected paying for a
  duplicate identical-tree artifact dispatch. Merged #84 as `a49e077d`
  with `[skip ci]`: its whole Git tree is exactly the tree built and
  full-tested at `6f150d75` in dispatched run `43980559348`.
- Used the reviewed #88 promoter from its tooling checkout against clean
  installed `main`, before the tooling-only change altered that tree.
  `PROMOTED_FROM` remains `6f150d75`; `PROMOTED_ON=a49e077d`;
  `PROMOTED_CI_RUN=43980559348`. No artifact relabeling or rebuild.
- Installed files match the original CI artifact (apart from the two added
  provenance markers); `piz --version` returns 0.17.2. The previous
  `92c8c465` pair is retained under
  `apps/zcode-cli/packages/cli/.dist-runtime.ci.rcBLPp.rollback/`;
  both old bundle checksums match the pre-promotion capture.
- #88's new tooling received its own selected CI run (`43990516821`),
  not a second full runtime gate/artifact build. Independent verifiers
  returned PASS+NOTES for #84 and #88. Runtime full CI included 13 bootstrap
  tests that passed on isolated rerun, not a clean first-pass suite.
- Actual T3 plan visibility remains unverified; the operator accepted that
  limitation. No credentials read/copied, model call, wrapper change,
  dependency install, live-core restart or branch deletion.
- [Evidence and provenance](docs/fork/reports/2026-11-16-acp-plan-ci-artifact-promotion.md).

Made by GPT-6.1 Sol (OpenAI, via Pi); operator request: promote the tested
ACP plan build without another identical-tree CI artifact run.

### 2026-11-19 — promotion of f3f79f79 (ACP plan visibility + effort advertising, CI artifact)

- Operator: promote merged #91 "from CI, from main". The PR's push run
  (44449003054 on `808e4450`) uploads no artifact by design (#81), and a
  first dispatch on the PR branch was cancelled after ~8 min when the
  operator chose main-only dispatch. Dispatch `44453919307` on `main` went
  green first pass (all checks plus selected and `--full` fork-test tiers).
- `promote-piz-from-ci.sh 44453919307` from clean main installed
  `dist-runtime-f3f79f790fc649264f955db18a553e31a282e448`:
  `PROMOTED_FROM`/`PROMOTED_ON` = `f3f79f79`, `PROMOTED_CI_RUN` = 44453919307;
  `piz --version` → 0.17.2; freshness grep `reasoningEffort` ×2 in
  `zcode-attach.cjs`, ×19 in `zcode.cjs`; tree clean, `core.hooksPath` unset.
  Previous pair retained at
  `apps/zcode-cli/packages/cli/.dist-runtime.ci.5MHP1d.rollback/`.
- No lockfile/dependency-manifest change since the promoted `92c8c465` (the
  cli `package.json` dependency block was only reordered; the test list grew)
  — no post-promote `pnpm install`.
- Added [docs/fork/promotion.md](docs/fork/promotion.md): the build/promote
  decision table, promote procedure, artifact-reuse rule and Blacksmith
  runner-budget rules (measured 2026-11-01..19: 100 ci runs ≈ 850 min;
  failures 43 %, clustered Nov 9–16; dispatches ≈ 95 min total).
  verification.md's ambiguous "dispatch once on the candidate" wording is
  corrected to dispatch-on-`main`; GLOSSARY defines `dist-runtime` and
  `dispatch run`; AGENTS.md and FORK.md point at the policy.
- Not exercised live (unchanged from #91's open item): the T3 picker showing
  the advertised effort choices for an inactive model. No model call, no
  live-core restart, no wrapper change.

### 2026-11-23 — upstream sync 4.0.0 (issue #94, sync/2026-11-23-a4b44451)

- Base `fec97590` (v3.18.2) → `a4b44451` ("chore: sync ZCode source
  v4.0.0", 2026-11-23; root 4.0.0, CLI workspace 0.18.0). One mainline
  commit: its single parent is the previous base; 2209 files,
  +149,753/−24,801. Public main checked the same day with `git ls-remote`.
- Timing: the operator asked at 01:22 for the merge to start at 04:01. A
  background `sleep` was meant to wake the session. It died, nothing ran,
  and the work started at 10:07 on the operator's prompt. A timed start
  needs a scheduled automation, not a sleeping shell.
- `git merge --no-ff --no-commit` on `main` `46a9688e`. 30 files conflicted
  and were resolved by hand; no blanket ours/theirs. No fork-deleted path
  conflicted, and the six fork-deleted prefixes are still untracked.
- Resolutions off the MCP seam (14 files):
  - `cli/src/arguments.ts`, `main.ts`, `tui-command.ts`, i18n `en-US` /
    `zh-CN`, `cli/package.json`: fork options, argv rewrite, socket-listener
    lifecycle (`closeOnInputEnd` off in listener mode), pi frontend loader
    and `/skill` suggestions. The fork delta is line-identical before and
    after the merge.
  - `cli/src/run.ts` and `docs/model-provider-project-access-token.md`:
    fork delta unchanged.
  - `bootstrap/src/zcode-protocol/workspace-model-runtime.ts`: both sides
    kept.
  - `bootstrap/src/auth-login.ts`: upstream's server-clock flow lifetime is
    threaded through the fork's `startCliOAuthLoginFlow` /
    `completeCliOAuthLoginFlow` split (`flowExpiresAtMs`); the Z.ai
    business-token exchange (#71) stays in the complete half.
  - `bootstrap/tests/process-provider-registry-runtime.test.ts`: the shared
    secret goes through upstream's `ZCODE_CREDENTIAL_SECRET` env shape.
  - `apps/zcode-cli/package.json`: upstream's version line.
  - `architecture-policy.yaml` and `tool/00-tool-change-chain.md`: union,
    plus the entries the MCP port needs (below).
- MCP seam (16 files): upstream 4.0.0 moved MCP connection ownership into
  `McpSession` (`core/src/mcp/runtime/session.ts`), fed by a configuration
  source. The fork's client-declared MCP code (issue #31) was ported onto
  that model instead of keeping a second apply path:
  - New `core/src/runtime/mcp-client-session.ts` (432 lines) owns an
    [override source](GLOSSARY.md). The runtime publishes one snapshot at a
    [turn boundary](GLOSSARY.md); a detach publishes the empty set; an
    [adoption](GLOSSARY.md) republishes; an unchanged declaration with dead
    servers gets one `revalidate` reconnect per explicit configure/resume
    ([reconnect debt](GLOSSARY.md)).
  - Retired: `prepareBorrowedMcp`, `borrowMcpAccess`, `mcpInFlightConnects`,
    `mcpDesiredVersion` / `mcpAppliedVersion` / `mcpAppliedServers`, the
    fork's own apply and startup paths, and their `connect_failed` log
    events. `core/src/runtime/methods/mcp.ts` is upstream's file again
    (534 lines; the fork had 828), so its line-count exemption and debt
    entry are gone.
  - Kept: turn-boundary application; a counter that discards an apply which
    completes after the attachment changed; the lazy MCP port for empty
    no-plugins sessions; session-isolated awaited closes in
    `adapters/src/mcp/pool.ts`; and children borrowing the parent's view.
  - New in the port: an unchanged declaration at a turn boundary is a
    no-op; sessions created with a declaration retry from the applied
    config; children wait for the [apply tail](GLOSSARY.md) and the
    connecting servers, then read the parent view once.
  - Entry wiring: the desktop entry keeps upstream's
    `mcpStartupPolicy: "background"`; the no-plugins shared core gets
    `noPlugins` and the default blocking startup.
  - Tests re-traced against the port: `acp-mcp-protocol-lifecycle` (the
    dead CMCP13 branch dropped), `client-mcp-lifecycle`,
    `workflow-child-mcp-borrow`, `mcp-client-config`, plus a new
    `mcp-client-port-fixture`. `prompt-admission`,
    `runtime-compact-context-window-cap` and `runtime-config` tests were
    adapted to upstream's shapes. None of these ran locally (CI only).
  - Specs: [acp-frontend.md](docs/design/v2/acp-frontend.md) has a
    "Configuration source" section and marks the November 12 real-T3 pass as
    pre-port history; `tool/00-tool-change-chain.md` and
    [the fork report](docs/fork/reports/acp-mcp-tools.md) say the same.
    GLOSSARY defines override source, apply tail, reconnect debt, turn
    boundary and adoption.
- Seam review of files only one side touched: the fork delta was compared
  before and after the merge on every fork-changed file that upstream also
  changed — 414 identical, 31 reviewed by reading. One bad automatic merge
  (swapped hunks in `core/src/subagent/runner.ts`) was fixed.
- `pnpm-lock.yaml`: merged. A script compared all 60 importers: each
  manifest specifier equals its lockfile specifier after overrides and
  auto-installed peers, every version has a package entry, and every
  workspace package has an importer. The fork delta is fork importers and
  fork deps only. `pnpm install --frozen-lockfile` was not run.
- Architecture check locally with `--base 46a9688e`: OK after one baseline
  refresh. `cli/src/attach/attach-session.ts` grew from 863 to 867 lines; it
  is byte-identical to `main`, and the earlier PRs that grew it did not have
  it in scope. 22 of the 29 runtime line-count exemptions are stale
  (harmless).
- Static checks written for this sync, because local typecheck, lint and
  tests are not allowed: 327 fork-delta TypeScript files parse; their
  forward imports and the 952 named imports that reach them from 8,778
  tracked files resolve; 72 hand-merged TypeScript files lost no upstream
  export; no import became unused (325 files compared with a baseline).
- Patch dispositions:
  - P001 (signing / extra usage): retained. The fork delta on 18
    signing-area files is line-identical before and after the merge.
    Allowance eligibility is not claimed from this.
  - P002 (TUI projection): retained. No `tui` file conflicted.
  - P003 (tui-pi): retained. The frontend seam in `tui-command.ts` is kept.
  - P004 (shared core, attach, no-plugins): retained. Socket listener,
    attach options and the no-plugins gate are unchanged; the MCP resolver
    and entry wiring moved with the port.
  - P005 (unresolved slash input): retained.
  - P006 (ACP frontend): retained. Client MCP now runs on `McpSession`.
- Open problems / unverified:
  - No local build, typecheck, lint or test ran (CI only). CI on the pushed
    head is the first real gate for the port.
  - The real-T3 and real-MCP behaviour of the ported client-MCP code is
    unverified. The November 12 pass covers the code before the port.
  - The attach lane drops five launch-only options, two of which arrived
    with 4.0.0: issue #95.
  - `cli/src/attach/attach-session.ts` is 67 lines over the 800-line
    ceiling (baselined debt).

Made by GLM-5.4 (Z.ai GLM Coding Plan, via ZCode); operator request: merge
upstream into piz. The timed 04:01 start did not fire; the work began at
10:07 on the operator's prompt.


### 2026-11-25 — promote upstream v4.0.0 as piz 0.18.0

- Merged PR #96 (`sync/2026-11-23-a4b44451`) into `main`; merged PR #99
  (`patch/exec-test-timing`, operator-approved) after its selected-tier CI passed.
  PR #99 only makes the pre-existing flaky Bash descendant-enumeration test use
  fast progress snapshots; it does not change production behavior.
- First artifact dispatch 45558241385 on `ea0dacd3` failed in the full tier on
  issue #68's known flaky test; no artifact was uploaded. Fixed-main dispatch
  45565058617 on `339179ef533a9aefb6e97f5976fc85b5ce39de49` passed the full tier
  and uploaded `dist-runtime-339179ef533a9aefb6e97f5976fc85b5ce39de49`.
- Promoted that CI artifact with `promote-piz-from-ci.sh 45565058617` from clean
  `main`; `PROMOTED_FROM` and `PROMOTED_ON` are `339179ef533a9aefb6e97f5976fc85b5ce39de49`,
  `PROMOTED_CI_RUN` is `45565058617`. `piz --version` now reports `0.18.0`.
- Because the sync changed `pnpm-lock.yaml`, ran pinned `pnpm install
  --frozen-lockfile` after promotion; it completed successfully. The prepare-step
  `core.hooksPath` was unset again. No local test or extra build was run.
- Verification limit: this records build, CI, installation and version identity.
  Real T3/MCP behavior of the ported client-MCP path remains unverified, as
  already recorded for PR #96.

Made by swe-2-1-medium (Devin); operator request: build the upstream-sync
candidate on CI and promote it.

### 2026-12-07 — upstream sync 4.2.0 (issue #122, sync/2026-12-07-82a618d4)

- Base `a4b44451` (v4.0.0) → `82a618d4` ("chore: sync ZCode source
  v4.2.0", 2026-12-07; root 4.2.0, CLI workspace 0.18.4). One mainline
  commit: its single parent is the previous base; 1315 files,
  +137,744/−14,719. Public main was checked with `git ls-remote` before and
  after the work; it had not moved.
- `git merge --no-ff --no-commit` on `main` `6ecb4989`. 19 files conflicted
  and were resolved by hand; no blanket ours/theirs. No fork-deleted path
  conflicted. Before these record updates, the result differed from `main`
  in 1315 files, +137,955/−15,371. About 75 minutes from branch creation to
  the commit.
- Merge audit on the final index, by blob hash: all 1,236 upstream-only
  paths equal upstream's blobs, and the 16 paths upstream deleted are gone.
  Of 553 fork-only paths, only the seven edited on this branch differ from
  `main` (four records, one design doc, one fork-only test fixture, one
  deleted test). Run again after the lint fix below: same result.
- Three fork patches are retired, because upstream 4.2.0 now owns the
  behaviour:
  - Z.AI business token at login (#71). Upstream makes the same exchange in
    `exchangeZaiBusinessToken` and deleted its own token cache. Upstream's
    deletion of `adapters/tests/zai-business-token-refresh.test.ts` won over
    the fork's edit; the coverage is in upstream's `auth.test.ts`.
  - SendMessage redelivery to a running subagent (`353dfc2c`). **This is a
    behaviour change.** Upstream removed the pending-message queue. A
    message that a running child cannot take now fails at once with
    "Nothing was queued; send it again in a moment". Before, the fork kept
    the message and delivered it later. Upstream's own tests
    (`subagent-parked`, the race case in `subagent-cold-resume`) encode
    this design, so the fork follows it.
    `core/src/subagent/runner.ts` is upstream's file again. The fork-only
    `core/tests/subagent-sendmessage-queue.test.ts` (9 regressions of the
    redelivery) is deleted. Restoring the old behaviour needs a redesign
    on upstream's runner, not a re-apply.
  - Serialized subagent artifact writes during shutdown (#104,
    `07b09cbe`). Upstream claims the terminal state before it writes
    artifacts, and writes `metadata.json` per path in order.
    `runtime-task/registry.ts` and `subagent/completion-notification.ts`
    are upstream's files again. The fork's #104 regression in
    `core/tests/subagent-cold-resume.test.ts` stays, adapted to that order.
- #50 (login failure reason) is kept and re-ported onto upstream's
  `exchangeZaiBusinessToken`. `CodingPlanApiKeyError.loginFailure` carries
  the HTTP status and a sanitized, length-capped `code`/`msg`, never the
  response body. `core/src/errors/error-payload.ts`, the CLI command center
  and ACP pass it on. Upstream's rule is a fixed error message only, so this
  stays a deliberate fork difference. New regression:
  `adapters/tests/zai-login-failure-reason.test.ts`.
- Log redaction (`adapters/src/logging/serialize.ts`): upstream's
  `isTokenCountKeyName` allowlist is now the rule for usage counters, by key
  name. The fork keeps one exception of its own: the bare `tokens` key, only
  with a finite non-negative integer. Two changes come from upstream. A
  value under an allowlisted counter name is no longer redacted, whatever
  its type. `boolean`, `null` and `undefined` under a sensitive key are no
  longer written as `[Redacted]`.
- Other resolutions:
  - `bootstrap/src/zcode-protocol-entrypoint.ts`: upstream's
    `createProtocolEffectiveModelSelectionResolver` replaces the fork's
    inline closure.
  - `zcode-protocol/server-operations.ts` and
    `core/src/runtime/methods/runtime-command-queue.ts`: both sides kept.
  - `bootstrap/src/auth-login.ts`: the fork's `startCliOAuthLoginFlow` /
    `completeCliOAuthLoginFlow` split stays on upstream's login flow.
  - `adapters/tests/auth.test.ts`, `project-token-cancellation`,
    `project-token-cold-recovery` and `project-token-refresh` are upstream's
    files. Bootstrap `auth-login`, `session-facade`,
    `process-provider-registry-runtime`, `zcode-protocol-auth-login` and cli
    `tui-login-polling` fixtures follow upstream's login flow.
  - Specs: `design/v2/auth-login.md`, `design/v2/logging.md` and
    `docs/model-provider-project-access-token.md` describe the fork parts
    that remain. `tool/07-subagent.md` is upstream's text plus one pointer
    to the fork's #104 regression.
- First CI run, on `b7391b71`: red on one rule. CLI lint `max-lines` for
  `bootstrap/src/zcode-protocol-entrypoint.ts`: 812 effective lines against
  a ceiling of 800 (`main` had 792; the merge added 20). Fix in the next
  commit: four fork-only pieces moved verbatim into
  `bootstrap/src/zcode-protocol/shared-core-host.ts` —
  `AttachedProtocolConnection`, `DETACHED_SERVER_SWEEP_INTERVAL_MS`, the
  socket self-registration and the cleanup over all owned servers. The
  entrypoint is at 776 now. The new file is a root of the
  `app-server-attach` module. No behaviour change. The same static checks
  pass on that commit: 328 files still parse, 5,730 named imports resolve,
  and the two files have no duplicate or unused declaration.
- CI on `fb79bb1b` did not start. Run 47900517865 ended in
  `startup_failure` with no job, and GitHub does not allow a retry of it.
  The workflow file is the same blob as on `main` and on `b7391b71`, whose
  run started. GitHub's status page showed Actions operational at 19:27 UTC.
  A dispatch on a branch is not allowed (`docs/fork/promotion.md`: dispatch
  only to promote), so one more commit (`d02bbe1d`, this file only)
  re-triggered the push run.
- That run did not start either. Run 47900857264 on `d02bbe1d` was created
  at 19:30 UTC and never got a job: at 04:49 UTC on 2026-12-08 it still
  showed `queued` with no job, and `gh run cancel` answered "Cannot cancel a
  workflow run that is completed". Both failed starts fall inside GitHub's
  Actions disruption of 2026-12-07. The status page opened "Disruption with
  GitHub Actions" at 19:29:21 UTC ("failures or delays when queueing and
  running workflows"), reported it mitigated at 19:56 UTC and resolved at
  20:09 UTC (read 2026-12-08 04:47 UTC). The `startup_failure` came three
  minutes before that post. The Blacksmith budget does not explain it: this
  repo used 427 s of `ci` wall-clock time in December, against a
  3000-minute monthly ceiling. Blacksmith's status page showed every
  component operational and no incident at 04:47 UTC. The status page does
  not name single runs, so this is a match in time, not a confirmed cause.
  The two runs that did not start had no job, so they used no runner time.
  The next commit re-triggers the push run again; it changes this file only.
- Seam review. The fork delta (fork changes relative to upstream) was
  compared before and after the merge on the 63 files that both sides
  changed. 32 are identical. Of the other 31: 19 are the hand-resolved
  conflicts, 4 differ only in context lines (`create-app.ts`,
  `session-persistence.test.ts`, `zcode-protocol.test.ts`, root
  `package.json`), and 8 were changed after the automatic merge to retire a
  patch or to follow upstream (`design/v2/logging.md`, `registry.ts`,
  `completion-notification.ts`, `subagent-cold-resume.test.ts`,
  `project-token-refresh.test.ts`, and the three business-token files that
  both sides deleted).
- Static checks written for this sync, because local typecheck, lint and
  tests are not allowed: 328 fork-delta TypeScript files parse; their module
  paths and 5,728 named imports resolve against complete export sets; no
  hand-merged file lost an upstream export; no import became unused. 566
  imports of external packages are not checked by it. Also: no duplicate
  declaration in 408 fork-delta TypeScript files, and no unused local that
  the merge introduced in 37 hand-merged files (compared with both parents).
  These checks compare text, exports and hashes. They do not typecheck, so
  they did not see the lint size rule that CI caught.
- `pnpm-lock.yaml`: merged; 60 importers, 2,538 packages, 2,598 snapshots,
  and no locked version without a package entry. A script compared every
  manifest with its importer: no mismatch that the fork or upstream did not
  already have. The fork's `zod@>=4 <5` override is kept.
  `pnpm install --frozen-lockfile` was not run.
- Architecture check locally with `--base 6ecb4989`: OK, 0 violations. The
  runtime file-size rule (800 lines, fixed exemptions) leaves 0 files over
  the ceiling without one.
- Patch dispositions:
  - P001 (signing / extra usage): retained. The fork delta on 17
    signing-area files is line-identical before and after the merge, and
    upstream touched none of them. Allowance eligibility is not claimed
    from this.
  - P002 (TUI projection): retained. No `tui` file conflicted.
  - P003 (tui-pi): retained. No file conflicted.
  - P004 (shared core, attach, no-plugins): retained. The entrypoint,
    server operations and runtime command queue were resolved by hand.
  - P005 (unresolved slash input): retained.
  - P006 (ACP frontend): retained. No ACP file conflicted.
- Open problems / unverified:
  - No local build, typecheck, lint or test ran (CI only). CI on the pushed
    head is the first real gate.
  - The redelivery retirement changes what a coordinator sees when it
    messages a busy child. It is untested on a real model run.
  - Real T3, MCP and ACP behaviour of the merged tree is unverified.
  - `zcode-protocol-entrypoint.ts` is 24 lines under the lint ceiling. The
    next upstream sync is likely to cross it again. A real split of the
    connection pool (detach, adoption, sweep) is still to do: issue #124.
  - Known before this sync and unchanged: over the shared-core protocol,
    `auth/loginComplete` returns only the fixed error text
    (`toErrorMessage`). The #50 reason reaches the standalone CLI and ACP
    paths only.

Made by GLM-5.4 (Z.ai GLM Coding Plan, via ZCode); operator request: merge
from upstream.
