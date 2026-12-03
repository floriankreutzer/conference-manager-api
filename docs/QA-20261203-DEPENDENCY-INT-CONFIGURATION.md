# CO-291 dependency release — proposed protected INT configuration

This is a candidate configuration for the existing two INT services, not a
provider plan, an applied deployment, or a product acceptance record.

## Exact selection

| Item | Selection |
| --- | --- |
| API runtime commit | `d190e9b8e2f6f592347b99cf637518b235420a53` |
| Protected frontend Gitlink and previously deployed frontend | `102ef9d57cd3fff20ac2805ba71982373740aefe` |
| Proposed immutable ref | `release/int-20261203-d190e9b` |
| Customer manifest SHA-256 | `bdbc2d7ce37d07a5f26bc9c865d3f552f79af09d1f38af0cc3dc3a9b7b0df594` |
| Platform manifest SHA-256 | `2e69d148162ca8e2cbf446bcb20153537d8a58ebacf6a4388daaccac87ee64b7` |

The [API dependency PR](https://github.com/floriankreutzer/conference-manager-api/pull/444)
and [its API Main run](https://github.com/floriankreutzer/conference-manager-api/actions/runs/47192597305)
passed and the deployed frontend is unchanged. The two independent clean
Node 22 builds matched both digests. The canonical artifact reader verified
315 Customer and 197 Platform files per build and refused mismatched API,
frontend, digest, origin and owner-access inputs. This is local artifact
evidence, not a verification of served bytes for the proposed release.

The schema-validated blueprint changes exactly four fields per existing
service: branch, literal build guard, exact API commit and its own frontend
manifest digest. No change to public origins, frontend source, settings,
database roles or schema, environment group, instance type, resource count,
auto-deploy, previews, or automatic blueprint sync.

## Gates and rollback

Do not merge or request a provider plan until the proposed ref is independently
confirmed at the exact API commit and protected against updates, deletion and
force-push, without bypass actors. This exact target had no effective freeze
when this candidate was prepared. An unprotected Git ref is not a release pin.
Review and qualify this configuration before merge and run the separate Main
checks before asking for the exact Render plan. Confirm the plan changes only
the two existing services with the expected pins. No external pilot, identity,
mail or domain change is part of this proposal.

The rollback pair remains the [verified current INT release](QA-20261203-CSV-REFLOW-PROFILE-VERIFICATION.md).
After any authorized rollout, independently validate the two actual native
provider receipts, exact sealed bytes and required readiness. Optional provider
status, persisted observer receipt and authenticated live acceptance require
separate evidence.
