# Protected INT personal refresh focus source preparation

Tracking: CO-310; cross-surface release evidence is tracked in CO-84 and overall
acceptance in CO-320. This source selection is not a deployment or acceptance.

## Exact source and scope

* Preparation parent: [qualified backend Main](https://github.com/floriankreutzer/conference-manager-api/commit/d9c061475ea32bda058358c59f62b2dac65fa658).
* Protected frontend F: `513bb387982919a6afa051ee50410d8370dee01f`, the qualified
  Main merge of [frontend PR497](https://github.com/floriankreutzer/conference-manager/pull/497).
  Its complete tree `8a40ddd82dbbfb654ea7fc2e6f8b8b158d869dd9` matches the exact
  reviewed candidate `c602f576fe4a92174732658cdd9c44da64c30774`.
* Candidate [CI46984002762](https://github.com/floriankreutzer/conference-manager/actions/runs/46984002762)
  and independent [Main CI47084706943](https://github.com/floriankreutzer/conference-manager/actions/runs/47084706943)
  both passed all seven jobs. Main Secret Scan and source inventory/attestation
  also passed. API base [Main CI47084686014](https://github.com/floriankreutzer/conference-manager-api/actions/runs/47084686014)
  passed all six jobs, including persistence, actual proof expiry and four
  browser/storage combinations.

The focused Refresh control retains focus when the current request projection
replaces it. A later keyboard or navigation action takes precedence. The change
does not alter authorization, object ownership, request persistence or recovery
replay. Exact behavior, regression and design evidence remain owned by the
[frontend record](https://github.com/floriankreutzer/conference-manager/blob/513bb387982919a6afa051ee50410d8370dee01f/docs/QA-20261202-PERSONAL-REFRESH-FOCUS.md).

The API source candidate changes only `vendor/protected-frontend` and this
record. Against the currently served API R1378, application sources, both
migration trees, dependency manifests, the unchanged protected build wrapper,
canonical Demo Gitlink and CI are identical at the preparation base. The other
differences are release configuration, observer/verifier selection, their tests
and release documentation. The frontend test counterpart remains
`e3fccfd550af3806761fb36ef082015c8f878f35`. Its `src/`, migration and protected
builder trees match the API base, but its dependency manifests and CI differ.
This is not a claim that the complete counterpart trees are identical.

## Qualification and deployment sequence

Require the API candidate's own native, dependency, security, source and review
gates and a separate qualifying Main run. Record the published candidate commit
as R. Follow the [existing release sequence](QA-20261109-SAAS1-FOLLOWUP-RELEASE.md)
for two clean R/F builds, independent byte/digest verification, a separately
qualified configuration and an immutable exact-release branch. Apply only a
fresh provider plan for the two existing INT services. Preserve the paused
Blueprint, Free/Frankfurt configuration, operator-owned inputs, existing
rollback configuration and disabled observer schedule. No new resource, cost,
credential, migration, reset or Product Acceptance is implied.

Until actual provider receipts and served-byte verification exist, the dated
[R1378/F9479 release record](QA-20261202-PLATFORM-CSRF-VERIFICATION.md) remains the
live baseline. After rollout, retest the original Refresh focus loss with
keyboard input in DE/EN, in the list and calendar. Reconcile runtime-observer
and passive DAST identities only against actual verified receipts. Neither CI
nor the release preparation proves the complete role matrix, device-specific
Safari/PDF behavior, operational Recovery or external Pilot acceptance.
