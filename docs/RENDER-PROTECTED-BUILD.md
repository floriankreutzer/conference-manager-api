# Protected INT Render build

Tracking: CO-85, INF-04/05. `render.int.yaml`
describes both existing protected INT services. The legacy `render.yaml` remains
a separate CI dependency and must not be synchronized over protected INT.

## Runtime observation expiry source selection — 14 December 2026

CO-84 selects [frontend 6cd2f7f](https://github.com/floriankreutzer/conference-manager/commit/6cd2f7f8e24acefe09f19278361c83b1c5e5f06d)
on [API base ec72418](https://github.com/floriankreutzer/conference-manager-api/commit/ec7241890ebdeeb34fcd575fa93f63288c184499).
The [frontend checks](https://github.com/floriankreutzer/conference-manager/actions/runs/49283288521)
and [API checks](https://github.com/floriankreutzer/conference-manager-api/actions/runs/49275618889)
cover those Main commits. The Platform runtime display ages the original
observation in place through navigation and tab resume. At the inclusive age
limit it stays fresh. A millisecond later the label becomes stale. Explicit
failures, deployment mismatches, the observation timestamp and focus are
preserved. The display makes no background request.

The [13 December configuration](QA-20261213-RECOVERY-INT-CONFIGURATION.md)
is the deployed baseline for this selection. The protected Gitlink changes
independently of the legacy Demo and CI refs. Keep the existing observer
selection and deployment receipts until both replacement services are verified.
No migration, recovery execution, role update, usage replay, collection or
schedule change is part of source selection.

Before activation qualify the published source and Main separately, reproduce
both sealed artifacts twice, protect the release branch and review the paired
configuration and provider plan. For an authorized observation, establish the
operator session before collection. Check the original timestamps on both
services and all three Customer mappings while fresh, leave the view open
through expiry, then reload and compare the timestamps. A single observation
does not establish continuous monitoring.

## Historical session and recovery source selection — 13 December 2026

CO-68 and CO-84 select [frontend 55a447f](https://github.com/floriankreutzer/conference-manager/commit/55a447f7a72a30b0bdee7cc8e026acce54cd9bf5)
on [API base ffb1cb3](https://github.com/floriankreutzer/conference-manager-api/commit/ffb1cb3a99d32a3438ad2fbf60277148ee564958).
The [frontend checks](https://github.com/floriankreutzer/conference-manager/actions/runs/49103573394)
and [API checks](https://github.com/floriankreutzer/conference-manager-api/actions/runs/49103747089)
qualify the respective Main commits. The exact pair also passed the three Platform
wire checks and the local PostgreSQL role, metering, usage and Product suites.

Ready sessions retain explicit logout. Business access remains gated. The
recovery failure view accepts only a validated support reference. Do not retry
an uncertain execution. Require the separate [INT role procedure](PROTECTED-RUNTIME-ROLE-BOOTSTRAP.md#existing-int-platform-recovery-execution)
and a disposable target before testing execution. The [metering read](PLATFORM-METERING.md#protected-int-current-month-observation-co-84-qa-09)
keeps missing counters unknown. Source selection runs no replay, collection,
observation or recovery and changes no grant, migration or provider setting.

The [12 December configuration](QA-20261212-ROOM-PLAN-INT-CONFIGURATION.md)
remains the rollback baseline. Its Customer receipt `dep-dcer4jt6e07s73agscdg`
and Platform receipt `dep-dcer4jt6e07s73agsd40` identified the deployment at source selection.
Keep the [observer selection](../scripts/data/protected-int-runtime-selection.json)
bound to that deployment until both replacement receipts are verified.
Rebuild this published source twice, protect the exact release ref and review
the separate configuration and provider plan before any application.

## Historical dependency deployment — 4 December 2026

The [applied configuration](https://github.com/floriankreutzer/conference-manager-api/blob/7d4cfaae00448ce259b5453e74599ccb14e7d649/render.int.yaml)
selected API `d190e9b8e2f6f592347b99cf637518b235420a53` and protected frontend
`102ef9d57cd3fff20ac2805ba71982373740aefe`. The two receipts still reported
live on 12 December were Customer `dep-dc99m28m7kps73frfj4g` and Platform
`dep-dc99i2gm7kps73fr09e0`. The [earlier observer selection](https://github.com/floriankreutzer/conference-manager-api/blob/ef6e45a21592cd20369e87c377548c2aa043ec86/scripts/data/protected-int-runtime-selection.json)
and [CO-291 release inputs](QA-20261203-DEPENDENCY-INT-CONFIGURATION.md)
identify the same pair. The earlier configuration file inside the runtime
commit describes its predecessor. Use the applied configuration to look up
the release pins and the runtime commit to look up the executable source.

## Room-plan source selection — 12 December 2026

CO-311 selects [frontend 7888658](https://github.com/floriankreutzer/conference-manager/commit/78886582e79896d23519ddcb7c2a0d9b1cbea859)
in `vendor/protected-frontend` on [API base b622bea](https://github.com/floriankreutzer/conference-manager-api/commit/b622beab0b28176709f7c531d089958ca226cbec).
The [frontend Main checks](https://github.com/floriankreutzer/conference-manager/actions/runs/48989951879)
cover dismissal, keyboard and pointer activation, long titles and actual
200% Chromium tab zoom. Compared with the deployed frontend, the browser source
and asset changes are confined to the preview module, manager stylesheet and
the explicit no-wrap setting on Platform metering records from frontend #507.
The [API base checks](https://github.com/floriankreutzer/conference-manager-api/actions/runs/48962586842)
precede this selection. The legacy Demo Gitlink and acceptance refs stay fixed.

Qualify the published source commit separately, reproduce both sealed builds
from two clean checkouts and verify their inventories and profile bindings.
Keep the current deployment and observer references until the corresponding
release steps. The [pending configuration](QA-20261204-RECOVERY-PREVIEW-INT-CONFIGURATION.md)
still selects the earlier frontend. The API base already includes the recovery
preview change. Its operator prerequisites and independent grant evidence
remain mandatory before rollout. A new release needs its own frozen ref,
reviewed configuration, exact provider plan and post-deployment checks.
Do not sync the pending configuration to deliver the new frontend.

## Historical CSV reflow and profile-label deployment — 3 December 2026

Both existing INT services then ran [API 326a8b6](https://github.com/floriankreutzer/conference-manager-api/commit/326a8b6c5108a4c3aa790a735a9a1701017ca2ab)
and [protected frontend 102ef9d5](https://github.com/floriankreutzer/conference-manager/commit/102ef9d57cd3fff20ac2805ba71982373740aefe)
from frozen branch `release/int-20261203-326a8b6`. The
[deployment and verification record](QA-20261203-CSV-REFLOW-PROFILE-VERIFICATION.md)
binds both actual receipts, both independently reconstructed manifests and
all 512 publicly served files. Required readiness was ready at observation time.
No persisted observer receipt or authenticated Product Acceptance is implied.
The observer schedule and Blueprint auto-sync remain disabled.

## Historical verified personal refresh deployment — 3 December 2026

Both existing INT services then ran [API e8ecbcb](https://github.com/floriankreutzer/conference-manager-api/commit/e8ecbcb8c09755caaf85dfe1ca01c02340d67b9e)
and [protected frontend 513bb38](https://github.com/floriankreutzer/conference-manager/commit/513bb387982919a6afa051ee50410d8370dee01f)
from frozen branch `release/int-20261203-e8ecbcb`. Customer receipt
`dep-dc8mji6i0phs73d6fp80` completed at `2026-12-03T13:09:13.323Z`
and Platform receipt `dep-dc8mji6i0phs73d6fp6g` at `2026-12-03T13:09:49.662Z`.
The [release verification](QA-20261203-PERSONAL-REFRESH-FOCUS-VERIFICATION.md)
records the approved plan, both live receipts, both exact manifests and complete
served-byte verification. Readiness is ready. Optional provider state remains
unknown. The observer schedule and Blueprint auto-sync are still disabled.

## Historical Platform CSRF deployment — 2 December 2026

Both existing INT services then ran API
`1378c1ae4891fb6a0e9507eb8489a6a82126007a` and protected frontend
`9479e2a0fef945f00cf43b3e6a4d9a95ca2c7d87` from frozen branch
`release/int-20261202-1378c1a`. The
[configuration record](QA-20261202-PLATFORM-CSRF-CONFIGURATION.md) identifies
the source/build inputs; the
[verification record](QA-20261202-PLATFORM-CSRF-VERIFICATION.md) distinguishes
completed source/Main qualification, actual provider application and hosted bytes.

Actual successful receipts are Customer `dep-dc89nth5efls73dkpmv0` at
`2026-12-02T22:31:16.709Z` and Platform `dep-dc89nth5efls73dkpm3g` at
`2026-12-02T22:31:16.608Z`. At `2026-12-02T22:32:48.030Z`, the canonical
read-only verifier confirmed all 315 Customer and 197 Platform files against
the independently qualified artifacts and both exact API identities. Required
state is ready; optional provider state remains unknown.

These receipts remain historical rollback evidence. The prior release keeps its
own dated observation and qualification records. No reset, migration, new
provider input, resource or spending change accompanied that deployment.

## Historical recovery deployment — 24 November 2026

The preceding observed deployed API source was
`4e64ba5d3f8fc94a38cc1af391897ce700d5faa4` and protected frontend
`2e452aff6e5d3db6f040065faece0146e1c6ec19` for room-change recovery.
[The configuration record](QA-20261123-SAAS2-ROOM-RECOVERY-CONFIGURATION.md)
contains exact source bindings and independently reproduced artifacts.
[The verification record](QA-20261124-SAAS2-ROOM-RECOVERY-VERIFICATION.md)
records completed candidate/Main qualification, actual provider application,
all hosted bytes and the retained synthetic booking's recovery and cancellation.

Actual successful receipts are Customer `dep-dc2dhke8bjmc73fbp850` at
`2026-11-24T00:23:33.522Z` and Platform `dep-dc2dhke8bjmc73fbp8s0` at
`2026-11-24T00:23:38.929Z`. All 315 Customer and 197 Platform files match the
qualified artifacts; both services are ready at R4e64ba5/F2e452aff.
The immediately preceding R67527/Fdda63 pair and
[its dated evidence](QA-20261123-SAAS2-RELEASE-VERIFICATION.md) remain historical.
Keep Blueprint auto-sync paused; do not deploy a later configuration commit as R.
No migration, reset, new provider input, resource or spending is authorized here.
Observer dispatch, recurring activation, qualification variables and Product
Acceptance remain separate gates. Earlier R671/Ff89 remains a historical rollback
checkpoint; the immediately preceding observed R67527/Fdda63 is retained in the
new configuration record.

## Historical Blueprint adoption — 30 October 2026

The existing Blueprint `conference-manager-demo` (`exs-daakihlg1s2s73df6jdg`)
owns both services and `conference-manager-demo-shared`. At the administration
readback on 2026-10-30 it uses Main/render.yaml with automatic sync paused.
Change that Blueprint's path to `render.int.yaml`; do not create a second
Blueprint or new services. Keep automatic sync paused. Inspect the provider's
proposed changes before any manual sync; existing resource IDs, Free plans,
Frankfurt, disabled previews/auto-deploy, origins and readiness paths must match.

The Blueprint follows Main, but both services select the separately frozen Git
branch `release/int-20261030-ca1f06b` at
`ca1f06b5b5181965f7c3aeffdc235aa44c638771`. Its GitHub ruleset must be active,
target exactly that branch, prohibit updates, deletion and force pushes, and have
no bypass actors. Verify both the ref and effective rules before syncing. This
keeps a fresh build independent of later Main movement; selecting Main would
make the existing exact-source build guard reject a rebuild.

On 2026-10-30 both existing services were changed to that branch using Dashboard
Save changes with auto-deploy off. Provider readback confirmed the branch and
the unchanged live deploy receipts: Customer `dep-dbibkggu01pc7397eb40` and
Platform `dep-dbibkjnlk1mc73fr97gg`. This configuration-only adoption did not
trigger a deploy. The active exact-branch ruleset is `26239613`, with no bypass.

A subsequent manual Blueprint sync can redeploy the existing qualified source pair; inspect the
proposed resources and then verify both real deploy receipts, manifest digests
and readiness. No service code, data, schema or secret is migrated by that sync.
Record the new receipts in the observer selection only after actual success;
the existing receipts remain historical evidence rather than guessed new IDs.
For a future release, create and protect a new immutable release branch and
update the Blueprint's pair, source guards and digests together after qualification.

The previous Blueprint snapshot froze the actually deployed API `ca1f06b5b5181965f7c3aeffdc235aa44c638771`
and frontend `2ddcf3859505fe62a46ac008fb1d6e9059711bbb`, including the existing
literal build guards and clean frontend clone. It intentionally does not activate
the newer wrapper merely by adopting IaC. Source selection, runtime pins and
both independently reviewed frontend digests must change together in a separately
qualified paired release. Do not sync this dated snapshot if another release or
domain migration has since changed those values; reconcile the file first.

Both artifact digests were independently reproduced and matched to the actual
Render build logs; they and the public service version are pinned explicitly.
At 2026-10-30 19:33 UTC the canonical collector also verified every served sealed
file against those independently rebuilt artifacts and read both public health
and status endpoints. This read-only in-memory check did not persist an observer
record, exercise database credentials, or prove recurring freshness.
Credentials, epochs, provider identity/owner inputs, current Node version/pool
bounds and participant flag are explicit `sync: false` inputs. These
are prompts only on initial creation; Render ignores them when updating an
existing Blueprint, retaining current values. New required inputs must therefore
be entered separately and verified. Never generate or rotate keys during adoption.
The legacy group remains owned but unlinked: its existing omitted values survive,
and forbidden `DEMO_*` inputs must not enter either protected runtime. Verify the
actual linked-group state before applying; do not detach a live dependency blindly.

The Blueprint provisions no database, worker, disk, paid compute or extra service.
Independent existing data/provider resources and their restricted credentials are
operator inputs, not resources to recreate. Dashboard-only workspace billing,
quotas and private repository credentials remain external administration tasks.

## Qualified build-wrapper activation

Build command after qualification:

```sh
node scripts/render-build-protected.mjs
```

Provide the independently qualified nonsecret inputs: PROTECTED_API_COMMIT and
PROTECTED_FRONTEND_COMMIT (full immutable commits), PROTECTED_ENVIRONMENT=int,
PROTECTED_CUSTOMER_ORIGIN, PROTECTED_PLATFORM_ORIGIN and explicit true/false values
for PROTECTED_SYNTHETIC_ENABLED, PROTECTED_PRESENTATION_MICROSOFT_ENABLED,
PROTECTED_PRESENTATION_INVITATIONS_ENABLED and PROTECTED_OWNER_CUSTOMER_ACCESS_ENABLED.
The API pin must identify the actual deployed commit containing this wrapper,
not an earlier audited release or a mutable branch. The wrapper refuses dirty
tracked source and unknown inputs before deleting either fixed build directory.

The wrapper removes the obsolete .protected-ui-build cache and recreates
.protected-frontend, refuses symlink roots, verifies both source commits, installs
locked dependencies with lifecycle scripts disabled, then invokes the reviewed
frontend's own sealing builder in the provider-initialized submodule.
Only nonsecret profile inputs reach that builder. Its minimized output contains
both public manifest digests; those are evidence, not automatic runtime approval.
Configure each service's PROTECTED_HOSTED_FRONTEND_SHA256 independently after
qualification. Never derive and automatically trust the runtime digest at startup.

The previous separate source Gitlink `vendor/protected-frontend` was prepared at
`26e3a75bfa15f0a2ea1373e7f8e6ccc61a224dfc`, frontend PR480 (CO-322), as described
in the dated SaaS 2 source record. Its actual native protected checkout is
`d4ee97f316ad7a71220dc220359e121fd1d9c474`, with the same frontend tree; source
head, tested checkout and later merged Main remain separately evidenced.
That dated preparation required separate frontend and API candidate/Main
qualification. The 10 November configuration subsequently bound F26e to the
actual published API release source R405 and its two independently verified
manifest digests. Those historical sources and artifacts do not qualify the
now-superseded Raa732/F53fa selection. The later historical R671/Ff89
configuration had its own sources, native checks and independent artifacts.
The current pair and actual provider receipts are recorded at the top of this file.
The legacy `vendor/demo-frontend` and its Demo contract are unchanged. Render documents that
it initializes Git submodules using its connected Git-provider credentials:
<https://render.com/docs/git-provider#git-submodules>. The existing Render
installation must retain read access to both API and frontend repositories.

The wrapper requires a real initialized submodule directory, matching committed
Gitlink mode/SHA, exact checkout root/HEAD and clean frontend source before
installation or cache deletion. It performs no clone, fetch or checkout and has
no anonymous fallback, token-in-URL, GIT_ASKPASS input or new credential store.
An empty uninitialized submodule cannot fall through to the API repository's Git
root. Provider authentication failure therefore prevents preparation, rather than
silently creating an unrelated public checkout. Subprocess diagnostics are
captured and not reflected by the CLI. A successful build while sources are
public still does not prove actual private-state delivery: retain that separate
2 November cutover readback in frontend issue310.

Before switching either existing service, verify Blueprint ownership and absence
of conflicting sync, exact source pair, private read access, both independently
reviewed manifests, required CI and both native/browser release gates. Keep Free,
Frankfurt, autoDeployTrigger off, the separate protected Customer/Platform start
commands and their existing readiness paths. Do not introduce duplicate services,
change domain origins, reset data or activate new presentation capabilities.

The versioned wrapper is selected by the paired release configuration. Activation
is complete only after both actual services and their receipts match its qualified
source and artifact pins. A merged YAML file alone is not live evidence. Keep
the presentation flags scoped to the build command, as in the captured inline
command: the runtime deliberately rejects `PROTECTED_PRESENTATION_*` variables.
Do not add those build-only keys to either service's persistent environment.
The observer selection,
both successful deploy receipts, manifest digests and qualified observer SHA must
be updated together after an actual qualified release. Historical report values
must not be copied into a new active selection as current evidence.

Tests cover repeated stale directories, unrelated-file preservation, invalid
profiles, dirty/mismatched API and frontend source, missing/uninitialized Gitlinks,
wrong Gitlink mode/SHA, symlink escapes, builder environment isolation and rejected
output binding. They use a command adapter and real temporary
filesystem operations: they do not claim an authenticated Render build, actual
artifact sealing or a deployment. Those remain activation gates in INF-04/05.
