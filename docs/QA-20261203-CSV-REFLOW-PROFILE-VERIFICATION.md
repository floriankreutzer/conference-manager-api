# Protected INT frontend reflow and profile-label verification

Tracking: CO-84, CO-306, CO-300 and CO-320. Recorded on 3 December 2026.

## Exact release and receipt custody

The current observed runtime pair is API `326a8b6c5108a4c3aa790a735a9a1701017ca2ab`
and frontend `102ef9d57cd3fff20ac2805ba71982373740aefe`. The frozen branch
`release/int-20261203-326a8b6` was independently read at that exact API commit.
The effective GitHub rules prohibit updates, deletion and force pushes and target
that branch only. Public rules metadata does not expose the bypass list.

The [qualification record](QA-20261203-CSV-REFLOW-PROFILE-CONFIGURATION.md) records
the reproducible build and expected public manifest digests. The exact
[configuration Main](https://github.com/floriankreutzer/conference-manager-api/commit/953eb4b0a3383d0bfc4849f410379c9cf4f7a9e0)
passed its [separate six-job Main CI](https://github.com/floriankreutzer/conference-manager-api/actions/runs/47172651805).
The owner-approved Blueprint plan was applied to the two existing INT web
services only. Both native deploy receipts report live and trigger `blueprint_sync`.

| Surface | Deploy receipt | Completion UTC (native precision) | Sealed files |
| --- | --- | --- | --- |
| Customer | `dep-dc8rkgtg1s2s73cnqclg` | `2026-12-03T18:52:42.058996Z` | 315 |
| Platform | `dep-dc8rkgtg1s2s73cnqdd0` | `2026-12-03T18:52:42.128773Z` | 197 |

The recurring selection and read-only workflow use the same receipt times at
canonical millisecond precision. The deployed API commit is not the observer
source commit. At `2026-12-03T18:53:39.283Z`, the canonical read-only verifier
matched every served sealed file's length, digest and media type, both profile
and manifest bindings and both direct API build identities. Both required
states were ready. Optional dependencies remained unknown.

## Operational boundaries and rollback

Binding the source does not dispatch the observer, update its qualified SHA,
enable its schedule, change any credential or role, migrate data, or deploy
an application. The same-process persistence receipt still requires actual
collection in the qualified owner-only workflow. After its separate
candidate and Main qualification, one bounded manual execution and an
authenticated Platform readback are needed for current persisted evidence.
The observer schedule and the Render Blueprint auto-sync stay disabled.

Rollback evidence still refers to the previous matched
[deployment](QA-20261203-PERSONAL-REFRESH-FOCUS-VERIFICATION.md).
The recorded rollback reference is not a claim that recovery was exercised.
Authentication, role-specific product retests, external provider acceptance
and physical Safari or assistive technology remain separate criteria.
