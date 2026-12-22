# CO-291 grouped dependency qualification, 22 December 2026

The candidate keeps the manifest and lock from API PR 480, head
`e808c936bf6f0b6592feac20fee57423c2df9f5f`. That run stopped at the exact
runtime pin comparison. This revision separately updates the two approved
versions in that comparison and tests both superseded pins and ranges.

| Dependency | Base | Candidate | Boundary |
| --- | --- | --- | --- |
| @aws-sdk/client-s3 | 3.1187.0 | 3.1193.0 | S3 storage adapters |
| @simplewebauthn/server | 14.2.0 | 14.2.1 | Platform WebAuthn verification |
| @biomejs/biome | 2.6.10 | 2.6.11 | Development lint |
| es-module-lexer | 3.0.5 | 3.0.6 | Module boundary tooling |

The lock changes 29 package versions with no added or removed package paths.
The changes include eight AWS credential providers, checksums and Smithy core
3.42.0 to 3.43.2. The four S3 construction sites retain explicit credentials,
configured endpoints, path-style addressing, disabled regional redirects and
one attempt. No additional credential source or storage operation is enabled.

The passkey adapter still restricts registration to empty none attestation,
ES256 and user verification. Authentication remains bound to the challenge,
origin, relying party, operator, environment and stored credential. The earlier
14.0.3 assessment is historical. The exact server package requires Node 22.

On Node 22.24.0, installation from the lock with lifecycle scripts disabled,
dependency policy, audit and 51 focused tests passed. These covered storage
transport, media boundaries, daily insights, recovery faults, passkey verification,
HTTP and policy. The revised architecture check and negative version checks
passed separately. No production service, credential or migration was used.

Require independent review, full CI, PostgreSQL and all browser/storage jobs
before integration, then validate Main separately. Roll back the exact pins,
manifest, lock and related tests together if necessary.

## Follow-up from API PR 483

The second manifest and lock match `a0b3581b7f1e7d9767b97a5cf164e0188ac24b2f`
on top of the first qualification. S3 moves from 3.1193.0 to 3.1194.0.
The installed CommonJS entry changes its version string. The application
keeps the same endpoint, transport and credential restrictions.

MSAL Node moves from 7.2.4 to 7.2.5 and MSAL Common from 16.18.0 to 16.18.1.
The SDK changes authority discovery and client credential cache handling.
The Microsoft 365 adapter requests only its fixed Graph scope. Customer and
platform authentication use client secrets and keep the existing callback,
nonce, PKCE and claims checks. A synthetic test with an offline transport
now requires rejection of query and fragment suffixes before discovery.
The old SDK failed the query case. The new SDK rejects both without I/O.

The remaining version changes are transitive dependencies of MSAL Node.
jsonwebtoken moves from 9.0.2 to 9.0.3, jws from 3.2.3 to 4.0.1 and jwa
from 1.4.2 to 2.0.1. Application code does not import these packages directly.
Eleven other entries gain registry and integrity metadata at unchanged
versions. No package path or install script is added.

On Node 22.24.0, the locked install with lifecycle scripts disabled, audit,
dependency policy, architecture checks and 310 focused tests passed.
These include installed SDK contracts, Microsoft 365, storage and rejection
of both previous versions and ranges. The same integration checks and
rollback procedure apply to this follow-up.
