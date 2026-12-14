# CO-84 protected INT runtime observation expiry

This paired configuration selects a build for the two existing INT services.
It carries no deployment receipt or authorization to synchronize.

## Reproducible inputs

| Binding | Value |
| --- | --- |
| API source R | [2ba58f513f32b726eb06802958849762dd90e0b5](https://github.com/floriankreutzer/conference-manager-api/commit/2ba58f513f32b726eb06802958849762dd90e0b5) |
| Protected frontend F | [6cd2f7f8e24acefe09f19278361c83b1c5e5f06d](https://github.com/floriankreutzer/conference-manager/commit/6cd2f7f8e24acefe09f19278361c83b1c5e5f06d) |
| Release branch | `release/int-20261214-2ba58f5` |
| Customer manifest SHA-256 | `b157e2901ebc5bba319f466f0da0efd674b3f366d651e13e9b88626f81503576` |
| Platform manifest SHA-256 | `35e01a593cae1c3a3e8db95a9afc069d8ce468b79851984fbe1962971b512fa7` |

[API #475](https://github.com/floriankreutzer/conference-manager-api/pull/475)
selects [frontend #516](https://github.com/floriankreutzer/conference-manager/pull/516).
The [candidate](https://github.com/floriankreutzer/conference-manager-api/actions/runs/49290891876)
and [Main](https://github.com/floriankreutzer/conference-manager-api/actions/runs/49296345774)
share tree `3e2b199d7da8de254505fdba84ecdf49670910cd`.
Main `61f70a629650f4c337eb29e6762745cbe706742d` has a distinct commit ID. Bind the guard, build
and manifests to R. The [frontend Main checks](https://github.com/floriankreutzer/conference-manager/actions/runs/49283288521)
used API `e3fccfd550af3806761fb36ef082015c8f878f35`. The three Platform wire
checks passed separately against the selected API sources. Demo stays at
`9158135fbf7db5db4a95a149314c39348c476942`.

Two clean checkouts of published R with the protected Gitlink at F ran
`node scripts/render-build-protected.mjs` on Node 22.24.0 with the existing
INT origins, synthetic and owner access, Microsoft presentation and invitations.
All files and manifests matched across builds. The API reader rejected nine
incorrect bindings per surface per checkout covering both refs, both origins,
surface, environment, digest and both access flags.

Against the [13 December build](QA-20261213-RECOVERY-INT-CONFIGURATION.md),
all 315 Customer payloads (2,343,636 bytes) match. Its manifest still changes
because it binds the source pair. The Platform build has 197 files (1,532,784
bytes). Only `src/platform-admin/application.js` and
`src/platform-admin/runtime-observation.js` differ. Both path sets, API
application sources and migrations are unchanged.

## Before and after synchronization

1. Check the [source selection](RENDER-PROTECTED-BUILD.md), independent
   Main gates and attestation, and active release protection at R against
   updates, deletion and force pushes with no bypass. Require this configuration's
   own PR and Main gates. Compare the approved plan against both services.
   Only branch, literal guard, API ref, frontend ref and the respective digest
   may change. Preserve Free Frankfurt capacity, readiness paths, operator-owned
   settings and the unlinked group. Keep previews, automatic deploys,
   Blueprint auto-sync and the observer schedule off.
2. After an authorized sync verify both actual deployment receipts, readiness,
   source identities and every served payload. Keep existing observer,
   reporting and passive verification bindings until the pair is confirmed.
   Qualify replacement bindings separately on the current Main.
3. For an authorized single observation, establish the operator session first.
   Check both services and three Customer mappings while fresh. Keep the tab
   open through the 300-second deadline. Check stale labels, explicit error
   states, focus, expanded details and unchanged timestamps before and after
   reload. A single observation cannot establish continuous monitoring.

No migration, access grant, administrative session revocation, usage replay,
Product installation, quota or schedule change is part of this selection.
Never retry an uncertain revocation. Keep missing counters unknown.

For rollback compare the [applied configuration](https://github.com/floriankreutzer/conference-manager-api/blob/dc0122aef456e76b3905faaef1730dab1da10d2a/render.int.yaml)
on `release/int-20261213-5e4f80c` with Customer receipt
`dep-dcffs40473hc73ahniu0` and Platform receipt `dep-dcffs40473hc73ahnj00`.
Reconcile both services before deciding on a paired rollback. A redeployment
requires fresh receipts and independent verification.
