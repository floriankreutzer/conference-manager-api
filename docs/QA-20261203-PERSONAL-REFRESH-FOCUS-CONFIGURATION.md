# Protected INT personal refresh focus configuration

Tracking: CO-310. CO-84 retains cross-surface release evidence. CO-320 retains
overall Product Acceptance. This is a prepared source-bound configuration, not
a provider application or deployment receipt.

## Exact selection and scope

| Input | Exact value |
| --- | --- |
| Published API runtime source R | [e8ecbcb](https://github.com/floriankreutzer/conference-manager-api/commit/e8ecbcb8c09755caaf85dfe1ca01c02340d67b9e) |
| Protected frontend F | [513bb38](https://github.com/floriankreutzer/conference-manager/commit/513bb387982919a6afa051ee50410d8370dee01f) |
| Source PRs | [API446](https://github.com/floriankreutzer/conference-manager-api/pull/446), [FE497](https://github.com/floriankreutzer/conference-manager/pull/497) |
| Frozen source branch | `release/int-20261203-e8ecbcb` |
| Branch rules | [Ruleset 28652674](https://github.com/floriankreutzer/conference-manager-api/settings/rules/28652674) |
| Customer manifest SHA-256 | `68674b50d0e1429120875d8def35297fdfaf73f6011682126588e9d425eb1e77` |
| Platform manifest SHA-256 | `9b534bda1f1c419a7e205bf2faa993e8b1a359e032a6748c31a175b1e6ee37d1` |

The exact branch points at R and its active rule prevents updates, deletion and
force pushes without bypass actors. R selects exactly F through
`vendor/protected-frontend`. The later merge and configuration commits are not
the runtime source. Physical provider application requires confirmation of this
exact branch, this configuration and fresh provider change scope.

The personal request Refresh control retains focus when its current projection
replaces it. A later keyboard or navigation action takes precedence. List and
calendar use the same focus behavior after existing authority checks. No tenancy,
authorization, persistence, recovery, migration or dependency policy changes
are included. The [source record](QA-20261203-PERSONAL-REFRESH-FOCUS-SOURCE.md)
distinguishes immutable frontend/API counterparts and the previously deployed
state from the prepared source.

## Reproducible artifacts

Two distinct clean API clones at published R, each with its own initialized F,
ran the unchanged Render protected wrapper under Node22.23.5 between
`2026-12-03T11:41:04.178Z` and `2026-12-03T11:41:11.829Z`. Both received the exact existing INT Customer and Platform
origins and explicit enabled synthetic, Microsoft presentation, invitation and
owner-access flags. The effective inputs, API and FE bindings and both manifests
were identical across builds. The independent API reader verified every file's
length, digest and MIME, full file inventory and the exact scope. In all four
artifacts, the reader rejected every deliberate mismatch in manifest digest, API
ref, frontend ref, environment, customer origin and owner-access flag.

| Surface | Files per build | Bytes per build |
| --- | ---: | ---: |
| Customer | 315 | 2,340,855 |
| Platform | 197 | 1,527,644 |

The YAML passed the official Render JSON Schema with YAML 1.2 boolean semantics.
An independent recursive comparison found exactly ten semantic changes, five
per existing service. Those are branch, literal source guard in the existing
build command, API pin, frontend pin and the surface's manifest digest. No
change touches existing regions, plans, counts, origins, starts, probes,
environment key set, operator-owned values, schedule, automatic deploys,
previews or the unlinked legacy environment group. No infrastructure, cost,
credential, migration, reset or recurring job is added.

## Separate qualification and application

API446 [candidate CI](https://github.com/floriankreutzer/conference-manager-api/actions/runs/47094035846)
passed six jobs, including PostgreSQL persistence/migrations, elapsed proof
expiry and all four browser/store variants. [Secret Scan](https://github.com/floriankreutzer/conference-manager-api/actions/runs/47094035569),
[Dependency Policy](https://github.com/floriankreutzer/conference-manager-api/actions/runs/47094035388)
and [source inventory](https://github.com/floriankreutzer/conference-manager-api/actions/runs/47094035449)
passed and the authenticated exact-head automatic review found no issues.
The separate [API Main CI](https://github.com/floriankreutzer/conference-manager-api/actions/runs/47098307526),
[Main Secret Scan](https://github.com/floriankreutzer/conference-manager-api/actions/runs/47098307282)
and [Main source evidence](https://github.com/floriankreutzer/conference-manager-api/actions/runs/47098307304)
are bound to [the normal source merge](https://github.com/floriankreutzer/conference-manager-api/commit/188cc19c426dfef4e51348af84a6d4d7dd89b801).
Its full tree matches the qualified candidate. FE497 native candidate and
independent Main qualification are recorded in the source record. The local
Node22.23.5 full check completed 2,857 tests, HTTP DAST, 17 Platform security tests
and configured static and architecture checks. The host-injected warning was
suppressed via `NODE_NO_WARNINGS=1` for that local run only.

Completion of the separate source Main checks and this configuration's own
candidate, review, merge, Main and native Render plan are prerequisites before
provider application. Keep Blueprint `exs-daakihlg1s2s73df6jdg` paused with Auto
Sync disabled. A fresh approved plan may change only the two existing INT
services `srv-daakprhsrm7s73f82deg` and `srv-daakprhsrm7s73f82dg0`. After actual
application, require both exact deploy receipts, readiness/identity, and equality
of every served sealed byte, length and MIME. Then verify DE/EN keyboard focus
in the list and calendar and rebind DAST and Observer to the actual verified
receipts using their independent qualification. The Observer schedule stays
off. Live pilot identities, real device/printing/provider gates and final
Product Acceptance are not inferred from this preparation.

## Rollback baseline

The [independently observed previous pair](QA-20261202-PLATFORM-CSRF-VERIFICATION.md)
is [R1378c1a](https://github.com/floriankreutzer/conference-manager-api/commit/1378c1ae4891fb6a0e9507eb8489a6a82126007a)
and [F9479e2a](https://github.com/floriankreutzer/conference-manager/commit/9479e2a0fef945f00cf43b3e6a4d9a95ca2c7d87),
on `release/int-20261202-1378c1a`. Live receipts at preparation were
`dep-dc89nth5efls73dkpmv0` for Customer and `dep-dc89nth5efls73dkpm3g` for
Platform. The matching Customer and Platform manifest digests were
`cc83163a10edb45fb23b47f79cd129b5c45026538e03dc24903e05578e812ac5` and
`f68fdfb49b61b7caae61894523196b0e1001af45544f844f9fb4f8c291b22c10` respectively.
If application rollback is needed, use the complete matching configuration.
Application rollback neither rolls back data nor replaces operational recovery
acceptance.
