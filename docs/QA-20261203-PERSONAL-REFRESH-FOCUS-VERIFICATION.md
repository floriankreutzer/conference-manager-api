# Protected INT personal refresh release verification — 3 December 2026

Tracking: CO-310. CO-84 owns operational observation and CO-320 owns overall
Product Acceptance.

## Qualified sources and provider application

The active runtime source is [R e8ecbcb](https://github.com/floriankreutzer/conference-manager-api/commit/e8ecbcb8c09755caaf85dfe1ca01c02340d67b9e)
with protected frontend [F 513bb38](https://github.com/floriankreutzer/conference-manager/commit/513bb387982919a6afa051ee50410d8370dee01f).
The frozen `release/int-20261203-e8ecbcb` branch was read back at R. Its active
[exact ruleset 28652674](https://github.com/floriankreutzer/conference-manager-api/settings/rules/28652674)
has no bypass or excluded branch and prohibits update, deletion and force push.
The scope and separate candidate/review/Main evidence are retained in the
[source record](QA-20261203-PERSONAL-REFRESH-FOCUS-SOURCE.md) and
[configuration record](QA-20261203-PERSONAL-REFRESH-FOCUS-CONFIGURATION.md).

[API446](https://github.com/floriankreutzer/conference-manager-api/pull/446)
and [API447](https://github.com/floriankreutzer/conference-manager-api/pull/447)
passed all nine required contexts. Exact authentic reviews completed without
findings and both regular merge trees and parents were independently verified.
API446 [candidate](https://github.com/floriankreutzer/conference-manager-api/actions/runs/47094035846)
and [Main](https://github.com/floriankreutzer/conference-manager-api/actions/runs/47098307526)
and API447 [candidate](https://github.com/floriankreutzer/conference-manager-api/actions/runs/47098611556),
[exact automatic repeat](https://github.com/floriankreutzer/conference-manager-api/actions/runs/47098622236)
and [separate Main](https://github.com/floriankreutzer/conference-manager-api/actions/runs/47107873970)
passed all six native jobs including PostgreSQL, actual proof expiry and four
browser/store variants. [Source Main attestation](https://github.com/floriankreutzer/conference-manager-api/actions/runs/47098307304)
and [configuration Main attestation](https://github.com/floriankreutzer/conference-manager-api/actions/runs/47107873965)
passed. The reviewed frontend's native candidate and Main gates were distinct
from these API results. Later frontend Main changes were not part of this deployment.

The [approved Render plan](https://dashboard.render.com/blueprint/exs-daakihlg1s2s73df6jdg/sync/exe-dc8mi86i0phs73d6bbm0)
selected [configuration Main](https://github.com/floriankreutzer/conference-manager-api/commit/5dd6c4bc509db7b6cee3008783a3cfca1a0c19f7).
It updated exactly both existing web services with an exact branch, literal
build source guard, API and frontend pins and the proper manifest digest.
The provider masked the three variable values per service in its plan.
The exact qualified configuration and reproducible manifests independently
bind those values. No additional resource, required input or notice existed.
The owner approved that exact plan in this release. Both actual successful
receipts identify R and trigger `blueprint_sync`.

| Surface | Native deploy receipt | Successful completion UTC | Files / bytes |
| --- | --- | --- | --- |
| Customer | `dep-dc8mji6i0phs73d6fp80` | `2026-12-03T13:09:13.323Z` | 315 / 2,340,855 |
| Platform | `dep-dc8mji6i0phs73d6fp6g` | `2026-12-03T13:09:49.662Z` | 197 / 1,527,644 |

Both direct readiness endpoints returned HTTP 200 / ready. The canonical
read-only verifier from the deployed R under Node24.22.3 matched every sealed
served byte, length, digest and MIME against the two independently compiled
Node22.23.5 manifests and matched both API identities at `2026-12-03T13:10:50.530Z`.
Both use version `cm-int-20261021`, exact R/F and required state ready.
Optional integrations remain unknown. No credentials, epochs or database
writes were involved in this verification. This is not a persisted observation.

Public provider configuration retains Free / Frankfurt / one instance,
disabled auto-deploy and previews, the existing build tier and readiness
routes, and a paused Blueprint with auto-sync disabled. No migration, reset,
resource, schedule, spending or operator-owned value change is recorded.

## Follow-up and rollback

Reconcile the source-owned observer selection, fixed frontend checkout,
read-only verifier and separate passive DAST using these actual receipts.
They require separate candidate and Main evidence. The Observer schedule stays
disabled. A successful read-only check does not imply a fresh persisted
observation, authenticated Recovery, complete role/device coverage or Product
Acceptance. The original issue's authenticated keyboard retest, exact QA-08
Microsoft proof and the wider acceptance gates are independently tracked.

The preceding qualified [R1378/F9479 deployment record](QA-20261202-PLATFORM-CSRF-VERIFICATION.md)
retains historical receipts and complete rollback configuration. Any
application rollback must restore the matching pair of refs, build guard and
manifest digests on the same services. It does not roll back data or replace
operational recovery acceptance.
