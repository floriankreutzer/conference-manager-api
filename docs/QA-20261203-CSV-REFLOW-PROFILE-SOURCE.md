# Protected INT frontend reflow and profile-label source preparation

Tracking: CO-306 and CO-300. CO-84 owns the cross-surface release observation
and CO-320 owns Product Acceptance. This is source preparation, not a deployment.

## Scope and exact source

* Backend preparation parent `c29b65feaea36a3eeba2712571ca2d6d2951c49d` is the
  qualified API448 Main. Its [Main CI](https://github.com/floriankreutzer/conference-manager-api/actions/runs/47118713906)
  passed all six native jobs.
* Frontend `102ef9d57cd3fff20ac2805ba71982373740aefe` is the normal Main merge of
  [frontend PR502](https://github.com/floriankreutzer/conference-manager/pull/502),
  with complete tree `904671ded52f8adf8d74133754c34c3010e88098`, identical to the
  reviewed exact head `ea9b067b57f8f4f3085284e635b58eecd7b1ded2`.
* The runtime difference from deployed frontend `513bb387982919a6afa051ee50410d8370dee01f`
  is limited to the CSV control containment treatment and the German visible
  profile label from [frontend PR500](https://github.com/floriankreutzer/conference-manager/pull/500).
  The remaining changes are workflow and test files, not application runtime.
* The scope of this API source change is the protected frontend Gitlink and this
  document. API source, migrations, runtime package manifests and the protected
  build wrapper are unchanged from the deployed API `e8ecbcb8c09755caaf85dfe1ca01c02340d67b9e`.
  Preserve the distinct canonical Demo Gitlink and fixed test counterparts.

The CSS reflow keeps the existing native CSV controls within the shared sizing
grid at 390 CSS pixels in both languages. File semantics, data ownership,
validation, receipts, persistence and existing CSV/price completion orders stay
the same. The label becomes “Abmelden” in German and preserves the English
copy, role, session and sign-out behavior.

## Frontend qualification

[Separate Main CI](https://github.com/floriankreutzer/conference-manager/actions/runs/47137486283), [Main Secret Scan](https://github.com/floriankreutzer/conference-manager/actions/runs/47137486087) and [Main source evidence](https://github.com/floriankreutzer/conference-manager/actions/runs/47137486094) passed on the exact Main merge. The first Main WebKit job was cancelled at the aggregate budget boundary after 627 passing cases, leaving six unconfirmed. The [unchanged retry](https://github.com/floriankreutzer/conference-manager/actions/runs/47137486283/job/144401235014) passed all 633 and uploaded original browser report `15751627068`. The seven native Main jobs finished successfully on that rerun.

The candidate's [full native CI](https://github.com/floriankreutzer/conference-manager/actions/runs/47119691551)
was green after an unchanged retry. The first WebKit attempt logged all 633
tests passed but was cancelled at the aggregate budget boundary before report
upload. It remains a cancelled attempt. The [successful retry](https://github.com/floriankreutzer/conference-manager/actions/runs/47119691551/job/144335506028)
completed the same 633 tests and attached original browser report `15738069062`.
Exact-head review, dependency review, secret scan and source evidence passed.

The Main [native Chromium report](https://github.com/floriankreutzer/conference-manager/actions/runs/47137486283)
archive `15744408046` was independently checksum-verified and contained the
three original Guest A4 outputs. Standard one page, both localized maximums
two pages, 10/10 expected public text fields per maximum, six intact bounded
card frames per document and no private fixtures or print action in output.
This evidence is routed fixtures, not a real Safari device or authenticated
INT Guest PDF result.

## Separate qualification and future deployment

Follow the [governed release sequence](QA-20261109-SAAS1-FOLLOWUP-RELEASE.md).
Qualify this API source candidate and the separate API Main before binding the
published release source R to the protected frontend F. Rebuild and independently
verify both manifests from two clean R/F checkouts. Protect the exact release
branch and qualify the subsequent configuration separately. A fresh scoped
provider plan may update only the two existing INT services. Preserve the
paused Blueprint, no added spend, existing operator inputs and the disabled
observer schedule. Do not migrate, reset, rotate secrets or expand access.

The [previous release](QA-20261203-PERSONAL-REFRESH-FOCUS-VERIFICATION.md) keeps
its actual receipts and matching rollback pair. This source selection does not
replace those receipts. After a successful rollout, test DE/EN CSV containment
on the selected customer surfaces and the German profile label, and reconcile
observation/passive runtime evidence only against actual verified receipts.
Real iPhone Safari, assistive technology, authenticated INT PDF and the broader
Product Acceptance gates remain separate.
