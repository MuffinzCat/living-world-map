# Living World Map repository instructions

## Non-negotiable attribution rule

Do not disclose, mention, credit, link to, or add attribution for tool-assisted or generated authorship in project material or repository activity.

This prohibition applies to:

- Source code and comments
- Documentation
- Branches and tags
- Commit messages and trailers
- Contributor and co-author attribution
- Issues and their comments
- Pull requests, reviews, and comments
- Releases and changelogs
- Generated metadata
- Links to sessions, conversations, tasks, or generation records

Describe the work itself in ordinary project language. Never describe how or by which assistant, model, agent, or generation service it was produced. Never add generated co-author trailers or identify a tool as a contributor, developer, reviewer, or source.

Repository instruction files are the only exception because they must define this rule and use GitHub's required instruction filenames.

Before publishing repository content, inspect it for prohibited attribution, references, links, and metadata.

## Project foundation

Living World Map is a lightweight, data-first fantasy-map editor for worlds that grow during play.

Preserve its existing foundation:

- Browser-native HTML, CSS, and JavaScript
- Native JavaScript modules
- SVG map rendering
- Versioned JSON world files
- Static deployment through GitHub Pages
- Dependency-free baseline tests using Node.js built-ins
- Playwright as test-only browser-test tooling
- No application framework or application build step
- No coding agents

Do not delegate repository work to coding agents.

Do not introduce a framework, transpiler, bundler, generated application bundle, server-side application, or runtime dependency without explicit approval.

The repository already uses npm metadata and a pinned Playwright development dependency for browser testing. Do not add, replace, upgrade, or repurpose dependencies or package tooling without explicit approval. Modify package metadata, lock files, or build configuration only when required by an explicitly approved change.

Explicit approval means either:

- A direct instruction from the user in the current task that names the dependency, tool, or breaking change.
- An acceptance criterion in the assigned issue that names the dependency, tool, or breaking change.

A task merely appearing to need a dependency does not constitute approval. Unrelated issue comments, prior pull requests, or general wording such as “improve testing” do not constitute approval. Ask the user instead.

Keep the project readable by a capable beginner. Prefer plain functions and data structures, descriptive names, focused modules, nearby logic, and direct solutions that follow existing patterns.

Avoid speculative architecture, enterprise-style layering, unnecessary factories, dependency-injection systems, premature generalisation, excessive indirection, and files or wrappers that make the project harder to navigate.

## Before making changes

Before editing:

1. Read the relevant issue, its comments, its hierarchy, and all acceptance criteria.
2. Read these instructions.
3. Inspect the affected implementation, nearby modules, tests, and established patterns.
4. Check the current branch, working tree, and relevant pull-request state.
5. Identify existing behaviour and compatibility requirements.
6. Verify assumptions from repository content rather than guessing from filenames.
7. Confirm that the current branch and pull request belong only to the issue or explicitly approved issue-free task being implemented.

Do not edit first and investigate afterwards.

## Scope and review boundaries

Implement only the requested issue or explicitly approved issue-free task.

Do not include adjacent features, unrelated cleanup, interface redesigns, speculative refactors, architectural changes, or personal-preference rewrites.

Each issue must be implemented on its own focused branch and in its own pull request. Never implement two independent issues in one branch, work session, commit series, or pull request.

An explicitly approved issue-free task must also use its own focused branch and pull request unless the user directly specifies a different repository workflow for that task.

If unrelated problems are discovered, report them separately. Do not silently include them in the current branch, commit series, or pull request. File or update a separate issue when requested or when the repository's existing process requires it.

After opening or updating a pull request:

1. Stop at the review boundary.
2. Report the pull request's state, head revision, checks, unresolved feedback, and remaining verification.
3. Do not begin another issue or perform unrequested additional work.
4. Continue only when the user explicitly requests the next action, including any further change to the same pull request.

Working on a parent issue does not grant permission to combine its sub-issues.

When a parent issue has open sub-issues:

1. Inspect the issue hierarchy before editing.
2. Determine the intended or dependency order from the parent and child issues.
3. Implement one sub-issue at a time.
4. Give each sub-issue its own focused branch and pull request.
5. Stop at the review boundary after each pull request.
6. Wait for the user to explicitly continue before starting the next sub-issue.
7. After all sub-issues are complete, return to the parent issue and identify any requirements not satisfied by its children.
8. Put any remaining parent-only implementation in its own focused branch and pull request.

Ask before making a new product decision when ambiguity affects:

- User-authored data
- Migration or compatibility
- Destructive behaviour
- Security or secret access
- Interaction or visual design
- Data ownership
- Export behaviour
- Undo and redo
- Scope beyond the current issue

First inspect the repository and issue history for an existing decision. If guidance is still required, present the concrete options, trade-offs, and recommended choice concisely.

If no interactive reply is possible, do not proceed with an undecided change. Complete only the unambiguous work, open or update the pull request as a draft, and record the open question, options, and recommended choice in the pull-request body and a comment on the issue.

## World data and compatibility

Versioned JSON world data is the canonical source of truth.

When changing persisted data, account for:

- Canonical shape
- Validation
- Migration
- Stable identities
- Save and load
- Browser storage
- JSON export and reapplication
- SVG export where relevant
- Undo and redo
- Authored bounds
- Legacy compatibility
- Malformed input

Never silently discard, reinterpret, relocate, regenerate, or replace user-authored data.

Unknown but well-formed fields must be preserved unchanged through load, save, export, and migration. Malformed data must be rejected with a clear error identifying the offending field or structure. Never drop or rewrite fields merely to make a world pass validation.

Existing valid and supported legacy worlds must remain loadable unless a breaking change is explicitly approved. An approved breaking change requires an explicit migration or a clearly documented rejection rule.

Persisted and editable objects must use stable identities. Do not derive identity from rendered array positions or other unstable incidental details.

The same canonical data must produce the same meaningful result after rerendering, saving and loading, JSON round trips, migration, undo, and redo.

Persisted procedural behaviour must be deterministic. Do not reroll existing layouts during rendering or unrelated edits. When ordering requires a tie-breaker, define a stable secondary rule.

## Infinite world and history

Relevant features must support positive, negative, and mixed-sign world coordinates.

Do not reintroduce fixed-canvas or positive-only assumptions. Do not rewrite coordinates in a way that moves existing authored content.

View-only travel through empty space must not:

- Create world data
- Create history entries
- Expand authored bounds
- Enlarge exports
- Generate content without an authored source

The infinite water background is a visual base, not enormous serialised geometry.

Keep world mutations separate from view and interface state. Panning, zooming, fitting or resetting the view, opening controls, and selection-only changes must not create history entries.

Meaningful edits must integrate with undo and redo. One completed continuous gesture should normally create one history action, including painting, dragging, path creation, bend movement, erasing, and terrain replacement. Do not create one history entry per pointer movement.

A live preview may calculate and display the expected result during an active gesture, but it must not partially commit canonical world data.

Completing a gesture must commit its meaningful result once. Cancelling a gesture must leave canonical world data and history unchanged.

Undo and redo must restore the exact meaningful states before and after the completed action.

## Interface, accessibility, and export

Follow the existing visual and interaction language unless the issue explicitly requests a redesign.

Reuse established colours, symbols, spacing, controls, flyouts, selection behaviour, and tool-activation patterns. Do not create a second visual system for one feature.

Preserve semantic controls, accessible names, labels, keyboard support, focus behaviour, pressed and expanded states, status announcements, predictable cancellation, suitable control sizes, and existing desktop pointer behaviour.

Do not replace accessible controls with clickable decorative elements.

Editor-only elements must not appear in ordinary SVG exports, including:

- Selection marks and bounding boxes
- Drag and bend-point handles
- Brush and placement previews
- Tool overlays
- Focus and hover indicators
- Temporary editor status elements

Exports must preserve meaningful map appearance, ordering, geometry, and bounded authored extent.

## Implementation quality

Comments should explain intent, compatibility constraints, or non-obvious reasoning. Do not narrate syntax line by line.

Keep documentation factual, concise, and synchronised with implemented behaviour. Do not document planned behaviour as complete.

When replacing behaviour, remove the obsolete implementation when safe and within scope. Do not leave duplicate paths, unreachable code, stale listeners, conflicting configuration, commented-out replacements, or unused experimental files.

If an old path must remain temporarily, document why it remains, when it is used, and the condition for removing it.

Do not add or install dependencies without explicit approval. If a dependency appears necessary:

1. Check whether browser APIs, existing dependencies, or Node.js built-ins can solve the problem clearly.
2. Explain why the dependency is needed.
3. Explain its purpose, maintenance cost, and architectural effect.
4. Wait for approval.

Do not modify package metadata, lock files, build configuration, or dependency automation unless an explicitly approved change requires it.

## Tests and regression coverage

Prefer behaviour-focused tests over source-text assertions.

Where practical, test functions, state transitions, data mutations, validation, migration, round trips, geometry, coordinates, deterministic ordering, history, rendering, exports, and failure behaviour.

Use source-text assertions only for properties that exist solely in source or configuration, such as workflow triggers or forbidden event names.

Every feature requires focused automated coverage of its acceptance criteria.

Every fix for a reported, discovered, or introduced bug must include focused automated regression coverage for:

- The exact meaningful failure
- The corrected behaviour

Where practical, establish that the regression test fails against the broken behaviour before applying the product fix and passes afterwards. Use repository history, the unmodified failing branch state, or another safe comparison when available. Do not deliberately damage working code merely to demonstrate the failure.

A regression test must assert the meaningful failure. Merely confirming that the page loads, an element exists, or a control can be found is insufficient unless that was the actual defect.

Browser-visible interaction bugs require committed Playwright regression coverage through the ordinary visible application path.

Add focused lower-level coverage as well when the defect exists in an independently testable layer such as:

- Canonical data
- State transitions
- Geometry
- Validation
- Migration
- History
- Deterministic generation
- Rendering helpers
- Export logic

Do not weaken, delete, skip, broadly rewrite, or replace relevant tests merely to allow an implementation or fix to pass.

If a regression genuinely cannot be automated, the pull-request body must:

1. Explain specifically why automation is not practical.
2. State what remains unverified.
3. Provide exact owner-verification steps.
4. Describe the expected success and failure states.

An unautomated regression must be exceptional rather than the default.

## Browser and visual verification

Interaction-heavy and visual changes require browser verification. This includes pointer and touch behaviour, dragging, painting, live previews, selection, flyouts, keyboard and focus behaviour, responsive layouts, visual layering, SVG appearance, and GitHub Pages previews.

Durable committed Playwright tests and GitHub Actions artefacts are the default verification methods.

Do not perform routine direct browser interaction or one-time visual inspection during implementation when the behaviour can be covered durably in Playwright.

Targeted direct browser investigation is allowed when necessary to diagnose behaviour that the available tests and artefacts do not explain. It must not replace durable committed coverage or serve as a substitute for a failing or missing test.

For browser-visible behaviour, write or update committed Playwright tests. Keep Playwright tooling as a test-only development dependency rather than an application or runtime dependency.

Use meaningful behavioural assertions. Where appropriate, retain failure screenshots, traces, and HTML reports through the established Playwright configuration.

Before completion, inspect relevant Playwright results and available GitHub Actions artefacts. Inspect failed tests, logs, screenshots, traces, reports, and other available evidence before attempting direct reproduction.

A visual or interaction change is not adequately validated merely because it was inspected once.

When behaviour cannot reasonably be represented in Playwright, document the exact manual test for the repository owner. The instructions must include:

1. The URL or preview location to open.
2. The starting state and required setup.
3. The exact actions to take.
4. The expected observable result, including success and failure states.
5. Any relevant device, viewport, permissions, or edge case to check.

Do not claim that a manual test was performed or passed unless the repository owner reports the result.

Do not substitute an uncommitted exploratory script, temporary browser automation, or one-time manual inspection for durable committed coverage.

When a physical device or genuinely non-automatable interaction remains necessary, document the exact owner verification required rather than treating an automated approximation as conclusive.

Never claim that a command, interaction, visual result, exported file, workflow, or deployment was tested unless it was actually exercised.

If a required check cannot be completed, state:

- What remains unverified
- Why it could not be verified
- The exact manual check still required

## Validation

Use the repository's established validation processes.

Run applicable focused tests during implementation.

Before completing application or test changes, ensure the pinned npm dependencies are installed from the lock file when needed:

```sh
npm ci
```

Then run:

```sh
find src tests -name '*.js' -print0 | xargs -0 -n1 node --check
node --test tests/validation/*.test.js
npm run test:ui:chromium
npm run test:ui:smoke
git diff --check
```

Do not run `npm ci` merely to refresh or rewrite an already-correct lock file. Do not commit installation output or `node_modules/`.

The dependency-free Node suite and Playwright suite are separate. Do not use bare `node --test`, because it may discover browser-test files and execute the wrong test group or wait for browser-test infrastructure.

During implementation, run relevant focused tests before rerunning the complete required suites.

The GitHub Actions `Validation` and `Playwright UI` checks must pass before the pull request is considered ready. Treat the independent Actions checks as the authoritative validation in their pinned runner environments. Inspect available check results and failure artefacts rather than claiming success from local validation alone.

For documentation-only changes, run `git diff --check`. Run additional validation when the documentation changes executable commands, workflow configuration, or another directly testable behaviour.

For workflow changes, validate syntax with an existing repository tool where practical and inspect the complete workflow behaviour relevant to the change.

If an intentional visual change requires new or updated screenshot baselines:

1. Generate them in the repository's pinned Ubuntu 24.04 workflow environment.
2. Review the resulting PNG changes.
3. Commit only the reviewed Linux Chromium baselines.
4. Never update or accept visual baselines automatically merely to make a test pass.

Also inspect:

- The complete diff against the target branch
- `git status`, including untracked files
- Relevant committed Playwright coverage
- Relevant GitHub Actions results and available artefacts
- Relevant workflows, JSON, or SVG output

Use only commands supported by the current repository configuration. If an established script or path has changed, inspect the current configuration and use its actual replacement rather than inventing a command.

Report the exact commands run and their actual results. Separate local automated validation, GitHub Actions results, and manual verification.

## Local workspace

Perform all work inside the main local repository folder.

Do not create or use Git worktrees, secondary clones, temporary repositories, sibling working directories, or other out-of-folder development arrangements without explicit approval.

If temporary validation files are necessary, keep them under `.tmp/` at the repository root. Before committing and again before completion, remove them and confirm through `git status` that no temporary files remain tracked or untracked. Do not modify `.gitignore` merely to hide scratch files.

Before changing branches, ensure existing work is committed, intentionally stashed, or otherwise protected. Never discard unrelated local work.

## Branches and commits

Use one focused branch per issue or explicitly approved issue-free task.

Do not combine unrelated issues, features, fixes, refactors, documentation, workflows, or cleanup.

Do not reuse another issue's branch merely because the implementation areas overlap.

Each commit must represent one logical purpose:

- A feature commit contains only the feature and its directly required tests or documentation.
- A fix commit contains only the fix and its regression coverage.
- A refactor commit changes structure without changing behaviour.
- A test commit changes tests without adding product behaviour.
- A documentation commit contains no unrelated code changes.
- A workflow commit contains no unrelated application changes.
- A cleanup commit removes or simplifies obsolete material without adding a separate feature.

A feature or fix and its directly required tests may belong in the same logical commit. Separate them only when doing so improves reviewability without obscuring the implemented behaviour.

Do not disguise a mixed commit with a single-purpose label.

Use factual commit messages describing the change. Never include prohibited attribution or co-author trailers.

After committing, inspect the commit and confirm that it contains no unrelated changes.

## Pull requests and merge boundary

Each pull request must correspond to one issue or one explicitly approved issue-free task.

Pull requests must:

- Reference the relevant issue.
- If the approved task has no issue, state the task clearly in the pull-request body instead of inventing an issue reference.
- Avoid links to the approving conversation, session, or generation record.
- Explain the actual behaviour change.
- Describe important implementation decisions.
- List validation genuinely performed.
- Separate local automated validation, GitHub Actions results, and manual verification.
- List remaining manual checks.
- Identify known limitations or separately tracked follow-up work.
- Remain focused on one issue or approved task.
- Contain no prohibited attribution or links.

Do not pad pull-request descriptions with generic claims, repeated issue text, or testing that was not performed.

Do not merge pull requests. The user will merge personally or through Microsoft 365 Copilot after review.

Do not enable auto-merge, bypass review boundaries, remove review labels, or otherwise cause a merge without explicit instructions for that exact pull request.

After opening or updating a pull request, stop and report:

- The pull-request link and current state
- The head revision
- The checks that ran and their actual results
- Any unresolved review comments or requested changes
- Any remaining manual verification
- Any known limitation or separately tracked follow-up

Do not begin another issue or perform another unrequested change until the user explicitly continues after this review boundary.

## Workflows and security

Treat workflow changes as security-sensitive.

Preserve least-privilege permissions. Never expose secrets in logs, files, comments, artefacts, URLs, or generated metadata.

Do not execute untrusted pull-request code with privileged credentials. Do not introduce or restore `pull_request_target` without explicit approval and a documented security review.

When changing a workflow, inspect:

- Trigger events and relevant activity types
- Token permissions
- Secret access
- Checked-out refs
- Executable pull-request content
- Concurrency and cancellation
- Artefact and deployment boundaries
- Behaviour across every event path relevant to the workflow

Validate workflow syntax with an existing tool where practical. Keep workflow changes separate from unrelated application changes.

Do not weaken required checks, suppress genuine failures, hide errors, force-push, or rewrite published history merely to obtain a successful result.

## Instruction maintenance

Keep repository-wide guidance in `.github/copilot-instructions.md`.

Use path-specific files under `.github/instructions/` only when a directory or file type needs materially different guidance. Path-specific instructions must supplement these rules, not contradict or weaken them.

Keep instructions specific, actionable, concise, and based on durable repository conventions. Do not add temporary branch state, pull-request numbers, or one-time task details.

When adding or changing a rule, reconcile it with existing sections rather than adding repetitive or contradictory wording.

Update or remove instructions when repository changes make them obsolete.
