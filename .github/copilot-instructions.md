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

The repository instruction files are the sole necessary exception because they must define this rule and use GitHub’s required instruction filenames.

Before publishing repository content, inspect it for prohibited attribution, references, links, and metadata.

## Project foundation

Living World Map is a lightweight, data-first fantasy-map editor for worlds that grow during play.

Preserve its existing foundation:

- Browser-native HTML, CSS, and JavaScript
- Native JavaScript modules
- SVG map rendering
- Versioned JSON world files
- Static deployment through GitHub Pages
- Dependency-free baseline checks using Node.js built-ins; Playwright browser-test tooling is test-only and may be used only when it is already established in this repository, or when its introduction is explicitly approved for the current task
- No framework or build step

Do not introduce a framework, package manager, transpiler, bundler, generated application bundle, server-side application, or runtime dependency without explicit approval.

Explicit approval means a direct instruction from the user in the current task, or an acceptance criterion in the assigned issue that names the specific dependency, tool, or breaking change. Unrelated issue comments, prior pull requests, or general wording such as 'improve testing' do not count as approval; ask the user instead.

Keep the project readable by a capable beginner. Prefer plain functions and data structures, descriptive names, focused modules, nearby logic, and direct solutions that follow existing patterns.

Avoid speculative architecture, enterprise-style layering, unnecessary factories, dependency injection systems, premature generalisation, excessive indirection, and files or wrappers that make the project harder to navigate.

## Before making changes

Before editing:

1. Read the relevant issue and all acceptance criteria.
2. Read these instructions.
3. Inspect the affected implementation, nearby modules, tests, and established patterns.
4. Check the current branch, working tree, and relevant pull-request state.
5. Identify existing behaviour and compatibility requirements.
6. Verify assumptions from the repository instead of guessing from filenames.

Do not edit first and investigate afterward.

## Scope

Implement only the requested issue or explicitly approved task.

Do not include adjacent features, unrelated cleanup, interface redesigns, speculative refactors, architectural changes, or personal-preference rewrites.

If unrelated problems are discovered, report them separately in the chat reply. Do not silently include them in the current branch, commit, or pull request.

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

First inspect the repository and issue history for an existing decision. If guidance is still required, present the concrete options, trade-offs, and recommended choice concisely. If no interactive reply is possible in the current task, do not proceed with the undecided change. Complete only the unambiguous parts, open or update the pull request as a draft, and record the open question, options, and recommended choice in the pull request body and a comment on the issue.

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

Unknown but well-formed fields must be preserved unchanged through load, save, export and migration. Malformed data must be rejected with a clear error naming the offending field. Never drop or rewrite fields to make a world pass validation.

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

The infinite water background is a visual base, not enormous serialized geometry.

Keep world mutations separate from view and interface state. Panning, zooming, fitting or resetting the view, opening controls, and selection-only changes must not create history entries.

Meaningful edits must integrate with undo and redo. One continuous gesture should normally create one history action, including painting, dragging, path creation, bend movement, erasing, and terrain replacement. Do not create one entry per pointer movement.

Undo and redo must restore the exact meaningful state before and after the action.

## Interface, accessibility, and export

Follow the existing visual and interaction language unless the issue explicitly requests a redesign.

Reuse established colours, symbols, spacing, controls, flyouts, selection behaviour, and tool activation patterns. Do not create a second visual system for one feature.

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

Keep documentation factual, concise, and synchronized with implemented behaviour. Do not document planned behaviour as complete.

When replacing behaviour, remove the obsolete implementation when safe and within scope. Do not leave duplicate paths, unreachable code, stale listeners, conflicting configuration, commented-out replacements, or unused experimental files.

If an old path must remain temporarily, document why it remains, when it is used, and the condition for removing it.

Do not add or install dependencies without explicit approval. If a dependency appears necessary:

1. Check whether browser APIs or Node.js built-ins can solve the problem clearly.
2. Explain why the dependency is needed.
3. Explain its purpose, maintenance cost, and architectural effect.
4. Wait for approval.

Do not modify package metadata, lock files, build configuration, or dependency automation unless the approved task requires it.

## Tests

Prefer behaviour-focused tests over source-text assertions.

Where practical, test functions, state transitions, data mutations, validation, migration, round trips, geometry, coordinates, deterministic ordering, history, rendering, exports, and failure behaviour.

Use source-text assertions only for properties that exist solely in source or configuration, such as workflow triggers or forbidden event names.

Every bug fix requires focused regression coverage for the reported failure and corrected behaviour.

Every feature requires focused coverage of its acceptance criteria.

Do not weaken, remove, skip, or broadly rewrite relevant tests merely to obtain a passing result.

## Browser and visual verification

Interaction-heavy and visual changes also require browser verification. This includes pointer and touch behaviour, dragging, painting, live previews, selection, flyouts, keyboard and focus behaviour, responsive layouts, visual layering, SVG appearance, and GitHub Pages previews.

Do not perform routine browser interaction or visual verification directly during implementation. Durable committed Playwright tests and GitHub Actions artifacts are the default.

Before completion, inspect available Playwright test results and GitHub Actions artifacts. Targeted direct browser investigation is allowed when necessary to diagnose behavior that Actions artifacts do not explain, but it must not replace durable committed coverage or serve as a substitute for a failing or missing test.

For browser-visible behavior, write or update committed Playwright tests only when Playwright is already established in this repository, or when its introduction is explicitly approved for the current task. Keep Playwright tooling as a test-only dev dependency rather than an application or runtime dependency, and document the repository config, test location, and runner command when it is introduced. If no Playwright setup exists, do not invent package-manager commands or introduce a package configuration without explicit approval.

When Playwright coverage exists, test complete expected behavior with meaningful assertions and, where appropriate, capture failure screenshots, traces, and reports through the repository’s established Playwright configuration.

Prefer durable tests that run locally and in GitHub Actions over one-time manual or assistant-operated browser checks. A visual or interaction change is not adequately validated merely because it was inspected once.

Use the GitHub Actions results as the primary source of browser and visual validation. Inspect the failed test, logs, screenshots, traces, reports, and other uploaded artifacts before attempting direct reproduction.

Do not perform direct browser testing as an implementation or validation substitute. When behavior cannot reasonably be represented in Playwright, or when Playwright is not established, document the exact manual test for the repository owner to perform. The instructions must include:

1. The URL or preview location to open.
2. The starting state and required setup.
3. The exact actions to take.
4. The expected observable result, including success and failure states.
5. Any relevant device, viewport, permissions, or edge case to check.

Do not claim this manual test was performed or passed unless the repository owner reports the result.

If Playwright is established in the repository and a requested visual or interaction check is not covered, add the missing Playwright coverage as part of the current change. If Playwright is not established, do not introduce it; instead document the exact manual verification required and request approval to add Playwright separately. Do not substitute an uncommitted exploratory script, temporary browser automation, or one-time manual inspection for a durable committed test.

When a physical device or genuinely non-automatable interaction remains necessary, document the exact user verification required rather than attempting to treat an automated approximation as conclusive.

Never claim a command, interaction, visual result, exported file, workflow, or deployment was tested unless it was actually exercised.

If a required check cannot be completed, state:

- What remains unverified
- Why it could not be verified
- The exact manual check still required

## Validation

Use the repository’s existing dependency-free validation process.

Run the applicable focused tests during implementation. Before completion, always run the following commands. For documentation-only changes, `git diff --check` alone is sufficient.

```sh
find src tests -name '*.js' -print0 | xargs -0 -n1 node --check
node --test
git diff --check
```

Also inspect:

- The complete diff against the target branch
- `git status`
- Relevant browser behaviour by reviewing committed Playwright coverage and GitHub Actions results; do not perform routine manual browser interaction
- Relevant workflows, JSON, or SVG output

Do not invent package-manager commands when no matching package configuration exists.

Report the exact commands run and their actual results. Separate automated validation from manual verification.

## Local workspace

Perform all work inside the main local repository folder.

Do not create or use Git worktrees, secondary clones, temporary repositories, sibling working directories, or other out-of-folder development arrangements without explicit approval.

Keep temporary validation files under `.tmp/` at the repository root and delete them before committing. Do not modify `.gitignore` to add new scratch locations.

Before changing branches, ensure existing work is committed, intentionally stashed, or otherwise protected. Never discard unrelated local work.

## Branches and commits

Use one focused branch per issue or approved task. Do not combine unrelated issues, features, fixes, refactors, documentation, workflows, or cleanup unless explicitly approved.

Each commit must represent one logical purpose:

- A feature commit contains only the feature and directly required tests or documentation.
- A fix commit contains only the fix and its regression coverage.
- A refactor commit changes structure without changing behaviour.
- A test commit changes tests without adding product behaviour.
- A documentation commit contains no unrelated code changes.
- A workflow commit contains no unrelated application changes.
- A cleanup commit removes or simplifies obsolete material without adding a separate feature.

Do not disguise a mixed commit with a single-purpose label.

Use factual commit messages describing the change. Never include prohibited attribution or co-author trailers.

After committing, inspect the commit and confirm it contains no unrelated changes.

## Pull requests and merge boundary

Pull requests must:

- Reference the relevant issue. If the approved task has no issue, state the task description verbatim in the pull request body instead of an issue reference. Do not link to the approving conversation or session.
- Explain the actual behaviour change
- Describe important implementation decisions
- List validation genuinely performed
- Separate automated results from manual verification
- List remaining manual checks
- Identify known limitations or follow-up work
- Remain focused on one issue or approved task
- Contain no prohibited attribution or links

Do not pad pull-request descriptions with generic claims, repeated issue text, or testing that was not performed.

Do not merge pull requests. The user will merge personally or through Microsoft 365 Copilot after review.

Do not enable auto-merge, bypass review boundaries, remove review labels, or otherwise cause a merge without explicit instructions for that exact pull request.

After opening or updating a pull request, stop at the review boundary and report its state.

## Workflows and security

Treat workflow changes as security-sensitive.

Preserve least-privilege permissions. Never expose secrets in logs, files, comments, artifacts, URLs, or generated metadata.

Do not execute untrusted pull-request code with privileged credentials. Do not introduce or restore `pull_request_target` without explicit approval and a documented security review.

When changing a workflow, inspect:

- Trigger events
- Token permissions
- Secret access
- Checked-out refs
- Executable pull-request content
- Concurrency and cancellation
- Artifact and deployment boundaries
- Relevant opened, updated, reopened, closed, and merged behaviour

Validate workflow syntax with an existing tool where practical. Keep workflow changes separate from unrelated application changes.

Do not weaken required checks, suppress genuine failures, hide errors, force-push, or rewrite published history merely to obtain a successful result.

## Instruction maintenance

Keep repository-wide guidance in `.github/copilot-instructions.md`.

Use path-specific files under `.github/instructions/` only when a directory or file type needs materially different guidance. Path-specific instructions must supplement these rules, not contradict or weaken them.

Keep instructions specific, actionable, and based on durable repository conventions. Do not add temporary branch state, pull-request numbers, or one-time task details.

Update or remove instructions when the repository changes make them obsolete.
