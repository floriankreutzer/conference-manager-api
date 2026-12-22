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
