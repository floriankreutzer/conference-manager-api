# CO-311 protected INT room-plan release configuration

This is a proposed selection for the two existing services. No provider
application, database grant, recovery operation or Product Acceptance is implied.

## Source and build evidence

| Input | Value |
| --- | --- |
| API runtime R | [b302f5291b203410c78edfc91b71be3446382f73](https://github.com/floriankreutzer/conference-manager-api/commit/b302f5291b203410c78edfc91b71be3446382f73) |
| Protected frontend F | [78886582e79896d23519ddcb7c2a0d9b1cbea859](https://github.com/floriankreutzer/conference-manager/commit/78886582e79896d23519ddcb7c2a0d9b1cbea859) |
| Release branch | `release/int-20261212-b302f52` |
| Customer manifest SHA-256 | `f6d4dcbdede33ef7e96a24198d2ea407dde9b5e8979a87534efa5e7c6b3bc37b` |
| Platform manifest SHA-256 | `a71e065c0fd5204f2b22264a81f632a9618424f3cfa8084d7a7422f1beef9964` |

[API #464](https://github.com/floriankreutzer/conference-manager-api/pull/464)
selects the [protected source](RENDER-PROTECTED-BUILD.md). The room-plan
changes were checked on [frontend Main](https://github.com/floriankreutzer/conference-manager/actions/runs/48989951879).
[API candidate CI](https://github.com/floriankreutzer/conference-manager-api/actions/runs/49004109741)
and [separate Main CI](https://github.com/floriankreutzer/conference-manager-api/actions/runs/49006730942)
passed. Main `4c62c22fdb9cfa686534f2802d3d919a4ec2fe99` has the same source
tree as R. Use the published R for both the literal guard and the manifests.
The API CI Demo pins remain unchanged and test the permanent Demo contract.
The two protected builds below use the exact R/F pair.

Frontend CI used API `e3fccfd550af3806761fb36ef082015c8f878f35`.
Compared with that pin, R changes two files in `src/` (Platform recovery
preview insert and Microsoft challenge diagnostics), dependencies and operator
tooling. Neither migration tree changed. The passkey, insight and runtime
wire checks from F also passed locally against R. Those checks do not replace
browser acceptance of the deployed pair or verify live role grants.

Two clean checkouts of published R, each with its own initialized protected
frontend Gitlink at F, ran the unchanged Render wrapper on Node 22.23.5
using the current INT origins and enabled synthetic, Microsoft presentation,
invitation and owner access flags. Both builds produced byte-identical manifests.
The API reader verified all files, lengths, digests and media types against
the complete inventories. For each artifact it rejected a wrong digest, API ref,
frontend ref, environment, surface, either origin, synthetic flag or owner access
flag. The 36 negative checks passed across the two builds.

| Sealed surface | Files | Payload bytes | Paths changed from the reconstructed 4 December release |
| --- | ---: | ---: | --- |
| Customer | 315 | 2,341,272 | `assets/manager-layout.css`, `assets/platform-admin.css`, `src/manager/room-plan-preview.js` |
| Platform | 197 | 1,527,667 | `assets/platform-admin.css` |

The previous pair reproduced both digests in the [4 December deployment inputs](QA-20261203-DEPENDENCY-INT-CONFIGURATION.md).
The comparison is local. It does not measure currently served bytes or test
new backend functionality against a live database. The Platform metering
layout change comes from frontend #507. Include that view in the live retest.

## Qualification and rollback

The YAML changes only the branch, literal build guard, exact API and frontend
refs and per-service manifest digest. Keep the existing paused Blueprint, two
Free Frankfurt services, operator inputs, readiness paths, disabled previews,
disabled automatic deployments and unlinked environment group unchanged.
Check the exact branch at R and require active protection against updates,
deletion and force pushes without bypass actors before configuration merge.
Verify the configuration's own PR and Main gates. Only a fresh plan bound to
that configuration and reviewed for the two existing services may be considered.
The previous unapplied plan selects different sources.

The [recovery preview prerequisites](QA-20261204-RECOVERY-PREVIEW-INT-CONFIGURATION.md)
still apply. Coordinate the shared maintenance window, accepted operator Main,
independent restore and key custody evidence, ledger, epoch and signed audit.
Require both services closed and runtime roles drained before the approved
[limited operator step](PROTECTED-RUNTIME-ROLE-BOOTSTRAP.md). No ad hoc SQL,
reset, execution of recovery or activation of recurring observation is included.

The rollback reference is the [applied configuration](https://github.com/floriankreutzer/conference-manager-api/blob/7d4cfaae00448ce259b5453e74599ccb14e7d649/render.int.yaml)
for API `d190e9b8e2f6f592347b99cf637518b235420a53` and frontend
`102ef9d57cd3fff20ac2805ba71982373740aefe`. The unactivated recovery-only
configuration is not the rollback pair. Preserve receipts and reconcile both
roles and running services before a separate rollback decision. Configuration
rollback does not revert SQL grants.

After an authorized application, require both native receipts, identities,
required readiness and equality of all served bytes. Check DE/EN preview
dismissal, focus, correct request activation and long-title reflow. Verify the
synthetic recovery preview and cancellation without executing recovery.
Reconcile passive DAST, deployment reporting and observer bindings against
the verified receipts. Live device and Product Acceptance remain separate.
