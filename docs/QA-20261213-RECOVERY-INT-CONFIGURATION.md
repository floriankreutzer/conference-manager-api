# CO-84 and CO-68 protected INT release configuration

This selection targets the two existing INT services. Deployment, the separate
database operator step and authenticated acceptance each require their own evidence.

## Source and build evidence

| Input | Value |
| --- | --- |
| API runtime R | [5e4f80cd7712c5010bc755d14b97f68ec27805ab](https://github.com/floriankreutzer/conference-manager-api/commit/5e4f80cd7712c5010bc755d14b97f68ec27805ab) |
| Protected frontend F | [55a447f7a72a30b0bdee7cc8e026acce54cd9bf5](https://github.com/floriankreutzer/conference-manager/commit/55a447f7a72a30b0bdee7cc8e026acce54cd9bf5) |
| Release branch | `release/int-20261213-5e4f80c` |
| Customer manifest SHA-256 | `4c7d8b29acc18a06a4339941192c36bb891c3884b45a0e9e6e4a7784f6fd846b` |
| Platform manifest SHA-256 | `9e8d041835604801bb4b7b3ca2f51f6bd73595ecbf25a4944c59a5a39901b7ce` |

[API #470](https://github.com/floriankreutzer/conference-manager-api/pull/470)
selects the [protected source](RENDER-PROTECTED-BUILD.md). The
[candidate checks](https://github.com/floriankreutzer/conference-manager-api/actions/runs/49106750935)
and [Main checks](https://github.com/floriankreutzer/conference-manager-api/actions/runs/49109529348)
cover the same tree `d20f4d449b9e228508d43a0bfa6d2e814aa8b76c`.
Main `9720699477d59c253ca1f7153d62b8825dc157bf` has a different commit ID.
Use R for the literal build guard and manifests.

The [frontend checks](https://github.com/floriankreutzer/conference-manager/actions/runs/49103573394)
use API `e3fccfd550af3806761fb36ef082015c8f878f35`. The Demo CI pins stay
fixed. The three Platform wire checks on F passed against the selected API
sources. Local PostgreSQL tests covered limited roles, replay, rollback, late
usage, missing gauges and synthetic profile separation. The migration trees
match the [12 December release](QA-20261212-ROOM-PLAN-INT-CONFIGURATION.md).

Two clean independent checkouts of published R with the protected Gitlink at F
ran the Render wrapper on Node 22.24.0 with the existing INT origins and synthetic,
owner, Microsoft presentation and invitation settings. The complete directories
and manifests were byte identical. The API reader verified all payloads and
rejected nine wrong bindings per surface per checkout, including both origins,
both refs, surface, environment, digest, synthetic and owner flags.

| Surface | Files | Payload bytes | Changed paths vs. reconstructed 12 December builds |
| --- | ---: | ---: | ---: |
| Customer | 315 | 2,343,636 | 6 |
| Platform | 197 | 1,529,605 | 4 |

Both surfaces change the shared Platform stylesheet, localized capability
messages and API client. Customer also changes app startup, the session shell
and context. Platform also changes its recovery UI. No path was removed.

## Qualification and rollback

1. Check both source runs, inventory and attestation, and protect the branch
   at R against updates, deletion and force pushes without bypass. Require this
   configuration's separate PR and Main gates. Only the branch, literal guard,
   two source pins and respective digest change per service. Check the exact
   approved provider plan. Retain the two Free Frankfurt services, readiness
   paths, operator settings, unlinked group and disabled previews, automatic
   deployments, Blueprint auto-sync and observation schedule.
2. Before [recovery execution grants](PROTECTED-RUNTIME-ROLE-BOOTSTRAP.md#existing-int-platform-recovery-execution),
   recheck the independent restore and custody evidence for accepted operator
   Main, epoch, ledger, segment, signed chains and role state. Require both
   services suspended and both roles drained. Use the protected offline
   `recovery_execution` operation once. Confirm only the intended Platform
   column delta and unchanged Customer isolation. Remove temporary inputs.
   Follow the operator runbook on any uncertain outcome. No migration, reset,
   ad hoc SQL, new credential or actual session revocation is part of that step.
3. Reconcile both services and the approved plan. Bind post-deployment checks
   to actual successful receipts, readiness, identities and all served bytes.
   Update observer, passive DAST and reporting pins only against confirmed
   evidence. Run at most one separately qualified manual observation and check
   the 300-second expiry. A reload must preserve the observation clock.
4. Verify a ready account can explicitly sign out without business access.
   Test a recovery only on an isolated disposable target with valid proof,
   audit and idempotency evidence. Never retry an uncertain revocation.
   Recheck [usage and Product sources](PROTECTED-PLATFORM-INSIGHTS.md) independently.
   No replay, quota change or Product installation is implied by this selection.

Rollback baseline is [the applied 12 December configuration](https://github.com/floriankreutzer/conference-manager-api/blob/ef6e45a21592cd20369e87c377548c2aa043ec86/render.int.yaml)
with Customer receipt `dep-dcer4jt6e07s73agscdg` and Platform receipt
`dep-dcer4jt6e07s73agsd40`. Preserve receipts and reconcile both roles
and services before deciding on rollback. Reverting the configuration does
not revert SQL grants or consumed recovery contexts.
