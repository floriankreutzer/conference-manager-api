# Protected Platform CSRF recovery source preparation

Tracking: CO-84; overall acceptance remains in CO-320. This is a prepared source
candidate, not a deployment receipt or completed Product Acceptance.

## Exact source selection

The API preparation base is `8ae6f3b7ffa1e46a905219ea4a6da6f52d5ceab8`.
The protected frontend Gitlink selects
`9479e2a0fef945f00cf43b3e6a4d9a95ca2c7d87`
([frontend PR496](https://github.com/floriankreutzer/conference-manager/pull/496)).
Only a parsed HTTP403 with `PLATFORM_CSRF_INVALID` invalidates the Platform
document. Existing authentication presentation offers explicit DE/EN reload,
discards protected state and never automatically repeats an action. Ordinary
authorization refusals and the enrollment-specific401 exception remain distinct.

The published API commit containing this Gitlink is source R. This change only
selects the protected frontend and records that preparation. Legacy Demo Gitlink,
acceptance refs, application code, dependencies, migrations, seeds, reset,
runtime configuration and observer selection are unchanged from the stated base.

## Qualification and counterpart boundary

Frontend candidate [CI46958955656](https://github.com/floriankreutzer/conference-manager/actions/runs/46958955656)
passed quality with 1,108 tests and the repository SAST policy. Its exact-head
automatic code review completed without findings. Full browser, protected-browser
and permanent three-customer/two-reset qualification were still pending when this
record was prepared. Local browser launch was blocked by absent binaries and a
denied download; that is not a browser pass.

The frontend's immutable API test counterpart remains
`e3fccfd550af3806761fb36ef082015c8f878f35`. Compared with that counterpart,
the preparation base has byte-identical complete `src/`, `migrations/` and
`demo-migrations/` trees, protected build wrapper and wrapper tests, legacy
`render.yaml` and `vendor/demo-frontend`. It is not a repository-wide identical
tree: package manifests/lockfile, workflow/source-access and browser mirror
handling, checks/tests, release/observer selections and documentation differ.
The dependency changes are independently scoped in
[the 2 December qualification](DEPENDENCY-REVIEW-20261202.md).
API base [Main CI46955419016](https://github.com/floriankreutzer/conference-manager-api/actions/runs/46955419016)
was still running at preparation. Its result cannot be inferred from earlier runs.

The prepared-source rule in
[the release sequence](QA-20261109-SAAS1-FOLLOWUP-RELEASE.md) permits this reversible
candidate before qualification completes; it waives no merge, Main or deployment
gate. Require full frontend candidate and separate Main qualification, exact
review, current API base Main qualification and this R candidate's own native,
database, security, review and permanent Demo gates. A changed frontend head
requires a new selection and qualification; do not carry old artifacts forward.

## Build, configuration and live acceptance

After R is published and qualified, execute two genuine clean R/F wrapper builds
under Node22 with initialized submodules and the existing explicit INT profile.
Independently verify every sealed file, size, MIME, inventory and source/profile
binding; require identical per-surface manifests and rejection of wrong digest
and API bindings. Qualify a separate configuration containing the exact frozen
release branch, literal R guard, R/F pins and both independently verified digests.

Until that qualified change is applied, deployed INT remains API
`4e64ba5d3f8fc94a38cc1af391897ce700d5faa4` / frontend
`2e452aff6e5d3db6f040065faece0146e1c6ec19` with its existing successful receipts.
Preserve the paused Blueprint, both Free/Frankfurt services, origins, flags and
operator-owned inputs. No migration, reset, additional provider input, resource,
recurring schedule or spending change is included.

After deployment require both actual receipts, readiness and served-byte checks.
Then verify the ordinary authenticated recovery path and explicit reload through
normal controls; a source/fixture pass is not live operator acceptance. Complete
target discovery, exact proof, selection, preview and cancel remain separately
required. Existing metric-source, actual-provider, independent security/recovery,
physical Safari and actual PDF acceptance remain open as applicable. Update
observer/verification bindings only after real receipts; keep the schedule off.
