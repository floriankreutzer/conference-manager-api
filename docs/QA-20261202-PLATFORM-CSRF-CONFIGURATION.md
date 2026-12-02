# Protected Platform CSRF recovery configuration

Tracking: CO-84; overall acceptance remains in CO-320. This records a prepared
configuration and reproducible artifacts, not provider application or completed
Product Acceptance.

## Immutable selection

| Input | Exact value |
| --- | --- |
| Published API source R | `1378c1ae4891fb6a0e9507eb8489a6a82126007a` |
| Protected frontend F | `9479e2a0fef945f00cf43b3e6a4d9a95ca2c7d87` |
| Source PRs | [API440](https://github.com/floriankreutzer/conference-manager-api/pull/440), [FE496](https://github.com/floriankreutzer/conference-manager/pull/496) |
| Frozen source branch | `release/int-20261202-1378c1a` |
| Customer manifest SHA256 | `cc83163a10edb45fb23b47f79cd129b5c45026538e03dc24903e05578e812ac5` |
| Platform manifest SHA256 | `f68fdfb49b61b7caae61894523196b0e1001af45544f844f9fb4f8c291b22c10` |

R selects exactly F through `vendor/protected-frontend`. The later configuration
or merge commit is not the runtime source. Before provider application, require
the exact branch at R with active rules forbidding updates, deletion and force
push, without bypass actors. Branch readback confirms exact R. Active exact-target
[ruleset28604502](https://github.com/floriankreutzer/conference-manager-api/settings/rules/28604502)
forbids all three operations and has an empty bypass list. Protection does not
constitute source Main or provider qualification.

## Scope and reproducible artifacts

Only a parsed HTTP403 carrying `PLATFORM_CSRF_INVALID` closes the stale Platform
document. Existing presentation provides explicit DE/EN reload, clears protected
state and never automatically repeats an action. Ordinary authorization refusals
remain distinct. The full source boundary and immutable API test counterpart are
recorded in [the source preparation](QA-20261202-PLATFORM-CSRF-SOURCE.md).

F includes the dependency baseline Feaa0f94. API R includes the qualified
dependency baseline8ae6f3b. See [the dependency review](DEPENDENCY-REVIEW-20261202.md).
Relative to the preceding live R4e64ba5, API application source and migrations
are unchanged; dependency manifests/lockfile, workflow/observer/documentation
and the selected frontend differ. Do not equate complete repository trees or
substitute older artifact hashes. Preserve the separate CO-291 preparation and
reconcile actual Main/provider selection before applying this configuration.

After R's own native candidate/security/review qualification, two distinct clean
API clones at published R, each with its own genuinely initialized frontend F,
executed the unchanged Render wrapper using Node22.23.5. The builds ran from
`2026-12-02T20:47:30.880Z` to `2026-12-02T20:47:46.203Z`, with both existing INT
origins and explicit synthetic, Microsoft, invitation and owner-access flags.
All four resulting artifacts passed the independent API reader. It checked the
complete inventory, every file's bytes, digest, length and MIME, and exact
source/profile binding. Each artifact rejected an incorrect manifest digest,
API ref, frontend ref, environment, customer origin and disabled owner flag.

| Surface | Files per build | Bytes per build | Reproducibility |
| --- | ---: | ---: | --- |
| Customer | 315 | 2,340,593 | Byte-identical manifests in both builds |
| Platform | 197 | 1,527,644 | Byte-identical manifests in both builds |

The artifact preparation did not waive frontend, separate Main, configuration
or provider qualification. The actual published R was used; no temporary local
source commit, changed wrapper, dirty-tree allowance or re-labelled artifact
was used.

## Qualification and application gates

API candidate CI46960770260 passed all six native jobs, including PostgreSQL
migrations/persistence, actual elapsed proof/code expiry, and all four browser
and storage variants. Secret Scan46960770428, source inventory46960770425 and
Dependency Policy46960770429 passed. Its authentic exact-head automatic review
completed without findings. Frontend candidate CI46958955656 passed all seven
native jobs, including both full browser suites, protected browsers and the
permanent three-customer/two-reset scenario. Its authentic exact-head review
completed without findings. FE496 was merged normally as
`ffd8bfbae79c94f025e19f0ff332c4c475224cf1`; independent readback confirmed exact
candidate tree equality. Separate frontend Main CI46968604075 passed all seven
jobs: 1,108 unit tests, 622 cases in each full browser suite, both protected
browsers and the permanent three-customer/two-reset scenario. Its Secret Scan
46968604128 and source evidence46968604046 passed, including native attestation
verification and tampered-byte/wrong-source negatives.

API440 was subsequently merged normally as
`a3a3379a34d71a7b9d55791c4073900f43c7ad77`; independent readback confirmed
candidate tree equality and parents8ae6f3b/R1378c1a. Its separate Main
CI46975913709, Secret Scan46975913595 and source evidence46975913635 were
running at configuration preparation. Their successful completion and this
configuration's own candidate/review/Main gates remain prerequisites before
provider application. Preserve historical failures and distinguish every exact
head; neither Main merge replaces the selected immutable runtime source R.

Exactly five semantic fields change for each existing service: frozen branch,
literal R build guard, API pin, frontend pin and corresponding manifest digest.
The prepared YAML passed the current Render JSON Schema with YAML1.2 boolean
semantics. An independent recursive comparison found exactly those ten semantic
changes, preserved every other field and matched both configured digests to both
clean builds. The local full Node22.23.5 backend check passed 2,857 tests, HTTP DAST
and 17 Platform security tests, without failures or skips. This local run used
`NODE_NO_WARNINGS=1` for the execution host's injected warning; the candidate's
ordinary native gates remain separately required.

The installed official Render CLI2.40.0 could not perform authenticated
validation because this environment has no CLI login; no CLI credential was
created. Require a successful fresh plan through the existing authenticated
Render connection before application; local schema validation is not that plan.

Preserve the paused Blueprint `exs-daakihlg1s2s73df6jdg`, Customer
`srv-daakprhsrm7s73f82deg`, Platform `srv-daakprhsrm7s73f82dg0`, retained unlinked
legacy group, Free/Frankfurt/one instance, disabled auto-deploy/previews, origins,
start/readiness paths, version and every operator-owned input. Build-only
presentation flags stay in the build command. No migration, reset, new resource,
new secret, recurring schedule, plan or spending change is included.

After actual application, require two fresh successful receipts, readiness and
independent complete served-byte equality. Reconcile observer and DAST bindings
only against those actual receipts and retain their own qualification gates;
keep the observer schedule disabled. Verify the ordinary authenticated recovery
path, exact proof, selected target, preview and cancel separately. Physical
Safari, actual live PDF, metric-source, independent security/recovery and product
acceptance evidence remain open as applicable. Never close those gates from
source, fixture, artifact or readiness results alone.

## Observed rollback

Before this application the observed live pair is API
`4e64ba5d3f8fc94a38cc1af391897ce700d5faa4` / frontend
`2e452aff6e5d3db6f040065faece0146e1c6ec19`, frozen branch
`release/int-20261123-4e64ba5`. Customer receipt `dep-dc2dhke8bjmc73fbp850` and
Platform receipt `dep-dc2dhke8bjmc73fbp8s0` are live at the preparation readback.
Their manifest digests are respectively
`652c82a3a83a0fb9193b725715134093bec91c933d603ccda385e2e11ae686cf` and
`d255ec1f24a74d3da66a1c8b1d5ff5da68cdb100a9e879df0498e37907ddc376`.
Restore the complete matching configuration if rollback becomes necessary;
application rollback does not reverse data or constitute recovery acceptance.
