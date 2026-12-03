# Protected INT frontend reflow and profile-label configuration

Tracking: CO-306 and CO-300. CO-84 retains cross-surface release evidence. CO-320
retains Product Acceptance. This is a prepared source-bound configuration, not
a provider application or deployment receipt.

## Exact selection and scope

| Input | Exact value |
| --- | --- |
| Published API runtime source R | [326a8b6](https://github.com/floriankreutzer/conference-manager-api/commit/326a8b6c5108a4c3aa790a735a9a1701017ca2ab) |
| Protected frontend F | [102ef9d5](https://github.com/floriankreutzer/conference-manager/commit/102ef9d57cd3fff20ac2805ba71982373740aefe) |
| Source PRs | [API449](https://github.com/floriankreutzer/conference-manager-api/pull/449), [FE502](https://github.com/floriankreutzer/conference-manager/pull/502) and [FE500](https://github.com/floriankreutzer/conference-manager/pull/500) |
| Frozen source branch | `release/int-20261203-326a8b6` |
| Branch rules | Required before merge or provider planning; active exact rule readback remains pending. |
| Customer manifest SHA-256 | `b088e68f58013d28e065a733ae735d64a59387a893498d4b2abe2a2b40c12240` |
| Platform manifest SHA-256 | `82d408c94b38d42a7e6f93aba65efead63165738cfd030e49cdba3900494e1bd` |

The proposed immutable branch must be created at exact R, which selects F through the protected Gitlink. Do not merge this configuration until the branch is independently verified at R and its active rule prevents update, deletion and force push without bypass. The separate branch/rule readback is tracked in CO-306. The later
merge and configuration commit are not the runtime source. Confirm the exact
branch, configuration and a fresh provider change scope before actual apply.

The [source record](QA-20261203-CSV-REFLOW-PROFILE-SOURCE.md) distinguishes the
new responsive CSV behavior, German sign-out label, qualified frontend and
previously deployed pair. This configuration changes neither API runtime
implementation, roles, routes, data, dependencies, migrations, trust boundaries
nor scheduled collection.

## Reproducible artifacts

Two distinct clean API checkouts at published R, each with independently
initialized F, ran the unchanged Render protected wrapper under Node 22.23.5
using the current INT origins and enabled synthetic, Microsoft presentation,
invitation and owner-access inputs. The API reader verified both manifests and
every sealed file's length, digest, content type and complete inventory.
Both builds produced byte-identical manifests and identical corresponding
files. For each of the four sealed artifacts the reader rejected all six
deliberate changes to digest, API ref, frontend ref, environment, Customer
origin or owner-access input.

| Surface | Sealed files per build | Sealed file bytes per build |
| --- | ---: | ---: |
| Customer | 315 | 2,341,134 |
| Platform | 197 | 1,527,646 |

The Blueprint passes the [official Render JSON Schema](https://render.com/schema/render.yaml.json)
using YAML 1.2 boolean semantics. An independent recursive comparison found
exactly ten semantic changes, five per existing service: exact branch, literal
build guard, API pin, frontend pin and the surface's manifest digest. No change
to service resource identity, region, plan, counts, origins, starts, probes,
environment key set, operator-owned values, schedule, automatic deploys,
previews or the unlinked legacy environment group.

## Separate qualification and application

[API449 candidate CI](https://github.com/floriankreutzer/conference-manager-api/actions/runs/47156145438) and the separate [API449 Main CI](https://github.com/floriankreutzer/conference-manager-api/actions/runs/47161064416) passed all six jobs, including PostgreSQL persistence, actual proof expiry and all four browser/store rows. Exact review, dependency policy, secret scan and source evidence passed for the candidate. Main secret scan and source evidence also passed. The normal Main merge `e3deb23e9c5cb11cc534fc670d8d3e7c71e1bed2` has exactly the qualified candidate tree.

Local configuration preparation passed the 14 focused artifact/wrapper checks and a field-by-field scope comparison against the active rollback configuration.

Complete the configuration candidate and separate Main gates before requesting
a fresh provider plan. Preserve the paused Blueprint and disabled auto-sync.
Restrict the approved plan to exactly the two existing INT web services. After
application, verify both corresponding native receipts, direct readiness and
release identity, and compare every served sealed file's bytes, length and
type. Separately retest the CSV controls in DE/EN and the German sign-out label
with an authorized synthetic role. Use actual receipts for any passive DAST or
observer rebinding. Leave the observer schedule disabled.

The [active prior deployment and rollback](QA-20261203-PERSONAL-REFRESH-FOCUS-VERIFICATION.md)
uses API `e8ecbcb8c09755caaf85dfe1ca01c02340d67b9e` and FE
`513bb387982919a6afa051ee50410d8370dee01f`. Restore the complete verified
previous source, branch, literal guard, pins and digests if rollback is needed.
A configuration commit or provider plan is not a deployment. Device Safari,
assistive technology, authenticated INT PDF and Product Acceptance remain
separate.
