# Protected Platform CSRF release verification — 2 December 2026

Tracking: CO-84; overall acceptance remains coordinated in CO-320.

The qualified source pair is deployed to both existing INT services. Independent
read-only verification matched every served sealed file and both API identities.
This records a bounded release result, not complete Recovery, metering, continuous
observation or Product Acceptance.

## Immutable source and qualification

Runtime R is `1378c1ae4891fb6a0e9507eb8489a6a82126007a`; its protected frontend
Gitlink is F `9479e2a0fef945f00cf43b3e6a4d9a95ca2c7d87`. Configuration Main
is a distinct commit and was not substituted for R. Source scope and the explicit
DE/EN CSRF recovery contract are in the
[source preparation](QA-20261202-PLATFORM-CSRF-SOURCE.md); clean-build inputs and
artifact negative checks are in the
[configuration preparation](QA-20261202-PLATFORM-CSRF-CONFIGURATION.md).

| Change | Candidate CI | Merge/Main | Separate Main CI |
| --- | --- | --- | --- |
| [Frontend496](https://github.com/floriankreutzer/conference-manager/pull/496) | 46958955656, success | `ffd8bfbae79c94f025e19f0ff332c4c475224cf1` | 46968604075, success |
| [API440](https://github.com/floriankreutzer/conference-manager-api/pull/440) | 46960770260, success | `a3a3379a34d71a7b9d55791c4073900f43c7ad77` | 46975913709, success |
| [API441](https://github.com/floriankreutzer/conference-manager-api/pull/441) | 46976146031, success | `698dc854124bedbcc51acfbf9d69b6a0f25fa6cd` | 46981372392, success |

All candidates completed authentic exact-head code review without findings;
unresolved threads were absent. Required checks and strict normal-merge rules
were retained. Independent readback confirmed each merge's reviewed tree and
ordered parents. Frontend candidate and Main passed all seven native CI jobs,
including 1,108 unit tests, 622 cases per full browser engine, both protected
engines and the permanent three-customer/two-reset acceptance. API source and
configuration candidate/Main completed quality, PostgreSQL and all four shared
browser/storage combinations, including actual elapsed proof-expiry checks.
Quality includes 2,857 tests, HTTP DAST and 17 Platform HTTP security cases.

Candidate dependency, secret and source inventory checks passed. Separate Main
Secret Scan and release evidence passed, including native attestation verification
and tampered-byte/wrong-source negatives. Configuration Main release evidence is
run46981372436. Source archives omit submodule bytes; the frontend artifacts were
qualified separately. Source inventory/attestation does not establish an image
inventory, SLSA level or complete security certification.

The frozen branch `release/int-20261202-1378c1a` was independently read back at R
before application. Active exact-target ruleset28604502 denies update, deletion
and force-push, excludes no matching refs and has no bypass actors. The preceding
frozen branch/ruleset remain unchanged.

## Provider application and hosted bytes

Fresh plan `exe-dc89npajnfac73e8kl4g` selected configuration Main698dc854 only
after all source and configuration gates completed. The reviewed plan contained
exactly two existing service updates, each with five changes: branch, literal
source build guard, API pin, frontend pin and manifest digest. It requested no
manual inputs and had no notices, new resources, replacements or removals.
The approved sync started both existing services at R.

| Surface | Successful provider receipt | Completion time, UTC |
| --- | --- | --- |
| Customer | `dep-dc89nth5efls73dkpmv0` | `2026-12-02T22:31:16.709Z` |
| Platform | `dep-dc89nth5efls73dkpm3g` | `2026-12-02T22:31:16.608Z` |

Provider completion times are normalized to the established millisecond contract.
Both receipts identify R and `blueprint_sync`. Readback retained Free/Frankfurt,
one instance per service, disabled auto-deploy/previews, unchanged start and
readiness paths, and the existing build tier. Blueprint auto-sync remains false;
the retained legacy environment group was not relinked. No secret, migration,
reset, data repair, resource or spending change was applied.

| Surface | Qualified manifest SHA256 | Files / bytes |
| --- | --- | --- |
| Customer | `cc83163a10edb45fb23b47f79cd129b5c45026538e03dc24903e05578e812ac5` | 315 / 2,340,593 |
| Platform | `f68fdfb49b61b7caae61894523196b0e1001af45544f844f9fb4f8c291b22c10` | 197 / 1,527,644 |

Both direct readiness routes returned HTTP200/ready. The unchanged canonical
`verifyProtectedRuntimeArtifacts` from the clean R source then ran under
Node24.22.3 against the independently sealed Node22.23.5 build artifacts. It
confirmed all512 response bodies, lengths, digests, MIME types, direct statuses
and fixed origins, followed by both actual API identities, at
`2026-12-02T22:32:48.030Z`. Both identify service version `cm-int-20261021`,
exact R/F and required state ready. Optional provider state remains unknown.
The verification used no cookie, database credential, epoch or business write
and persisted no observer record.

## Observation binding and acceptance limits

The observer selection, its fixed frontend allowlist/checkout and the separate
native read-only verifier now select the actual receipts above. The superseded
F2e452aff is explicitly refused by the observer regression along with all earlier
negative frontend controls. Owner, epoch, source, routing, exclusion, private
execution, budget and freshness boundaries remain unchanged.

This reconciliation requires its own full candidate/security/review/Main gates.
It does not update the qualified observer variable or enable the schedule.
Only a subsequently qualified bounded observation can establish persisted runtime
freshness, followed by independent UI readback inside the unchanged300-second
window. The separate DAST selection requires its own current release checks.

The rollback source remains the preceding observed R4e64ba5/F2e452aff pair and
its matching complete configuration. Historical receipts are retained as history.
The ordinary authenticated Recovery path, fresh exact Microsoft proof, eligible
target, preview and cancellation remain separately required. Actual live PDF,
physical Safari, optional dependencies, complete metering, independent security
and rollback/recovery acceptance are not established by this release evidence.
Later frontend work, including CO-310 refresh focus, is not silently substituted
for the deployed immutable F.
