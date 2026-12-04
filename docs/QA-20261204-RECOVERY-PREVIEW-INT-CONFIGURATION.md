# CO-84 protected INT recovery preview configuration

This is proposed configuration for the existing Customer and Platform services.
It is not a provider plan, an applied deployment, a grant receipt or live
acceptance. Keep Blueprint auto-sync, service auto-deploy and previews off.

| Item | Selection |
| --- | --- |
| API runtime commit | `772ff3a12430590c02e05a9b310cf784966b90a1` |
| Unchanged protected frontend Gitlink | `102ef9d57cd3fff20ac2805ba71982373740aefe` |
| Frozen API release ref | `release/int-20261204-772ff3a` |
| Customer manifest SHA-256 | `e00c66055b3ffd4aac495978aff24e6ce091dc0c7f6dfb2b9267a82952db8a79` |
| Platform manifest SHA-256 | `fd7c72a19b6c7b751e1f29988351fb2a701164d971b1c50bbc74bf5ac8281dd2` |

[API PR 455](https://github.com/floriankreutzer/conference-manager-api/pull/455)
and its [independent Main CI](https://github.com/floriankreutzer/conference-manager-api/actions/runs/47344672723)
qualify the source correction. The exact branch is scoped by the
[active immutable ruleset](https://github.com/floriankreutzer/conference-manager-api/settings/rules/28754200)
with update, deletion and force-push restrictions and no bypass actors.
The canonical clean Node 22 build reproduced both pinned manifest digests.
The blueprint changes only branch, literal build guard, exact API commit and
surface-specific manifest digest for each existing INT service. The frontend,
origins, database, service sizes, credentials and automatic triggers do not change.

## Operational boundary and rollback

Recheck the frozen ref and qualify this configuration before requesting the
provider plan. Review the exact provider plan for only the two existing services
and the declared pins. Do not apply it until the separate INT operation is
coordinated. The previously applied Render plan does not authorize this one.

The existing Platform role requires the reviewed column-limited
`recovery_preview` operation described in
[Protected runtime role bootstrap](PROTECTED-RUNTIME-ROLE-BOOTSTRAP.md).
In particular, retain the exact accepted operator source, independently
reconciled restore and custody evidence, signed audit and current ledger/epoch,
and closed services with both runtime roles drained. Apply that operation only
through the approved operator path. Do not substitute ad hoc SQL, apply to
another environment, or infer a grant from a source commit.

The previous deployment pin remains
[the CO-291 INT configuration](QA-20261203-DEPENDENCY-INT-CONFIGURATION.md).
On failure, preserve the receipts and independently reconcile grants and service
state before any separately reviewed rollback. Never restart a mixed source pair
or assume reverting a Blueprint rolls back SQL grants. After the approved change
read both native deployment receipts, deployed source identities, all sealed
bytes and required readiness independently. Verify the authorized synthetic
preview and cancel without executing recovery. Product acceptance and recurring
observation remain separate.
