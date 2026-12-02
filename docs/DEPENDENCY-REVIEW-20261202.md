# Grouped dependency qualification — 2 December 2026

CO-291 qualifies the exact package/lock candidate from PR426. The adapter set,
provider configuration, schema, seed and immutable frontend references are unchanged.

| Package | Previous | Candidate |
| --- | --- | --- |
| `@aws-sdk/client-s3` | 3.1164.0 | 3.1178.0 |
| `@azure/msal-node` | 7.1.2 | 7.2.3 |
| `@simplewebauthn/server` | 14.0.3 | 14.1.0 |
| `@biomejs/biome` | 2.6.4 | 2.6.9 |
| `es-module-lexer` | 3.0.4 | 3.0.5 |

The original candidate failed the deliberately exact runtime-version gate before
database/browser qualification. The correction updates only the three reviewed
runtime versions in that gate. Negative coverage now also rejects each newly
superseded version; ranges, missing and additional adapters remain rejected.

## Boundary assessment

The [S3 changelog](https://github.com/aws/aws-sdk-js-v3/blob/v3.1178.0/clients/client-s3/CHANGELOG.md)
adds replication-filter/encryption fields and multipart version identifiers in
this interval. These are not new operations requested by the existing media adapter.
The lock also changes AWS checksum/core/credential/signing packages and Smithy
core from 3.39.0 to 3.41.1; direct-client notes alone are not sufficient acceptance.
Existing real-SDK storage tests exercise signed PUT/GET/DELETE, exact endpoint and
credentials, bounded retries/deadlines, corruption, payload size and safe errors.

[MSAL Node changes](https://github.com/AzureAD/microsoft-authentication-library-for-js/blob/msal-node-v7.2.3/lib/msal-node/CHANGELOG.md)
include authorization-response sanitization and per-request state binding for the
interactive client. The [7.2.3 release](https://github.com/AzureAD/microsoft-authentication-library-for-js/releases/tag/msal-node-v7.2.3)
bumps Common to 16.17.0. The installed-SDK tests retain the application's exact
callback, nonce, PKCE, MFA claims and rejected-code contracts; the separate nonce
round-trip tests exercise real SDK validation across service instances. No scope,
authority, logging policy or token custody is expanded.

[SimpleWebAuthn 14.1.0](https://github.com/MasterKale/SimpleWebAuthn/releases/tag/v14.1.0)
adds optional convenience metadata and attestation updates, and rejects invalid
expected origin/RP values. The existing adapter validates its exact HTTPS origin,
rejects certificate-bearing attestation before SDK verification, and sanitizes SDK
errors. Its real ES256 tests cover valid registration/assertion and wrong origin,
RP, challenge, owner, signature, counter and cross-origin cases. No metadata service
or additional attestation format is enabled by this update.

The locked package inventory retains declared approved licenses and no install
lifecycle scripts. Installation uses `npm ci --ignore-scripts`. The unchanged
dependency policy and vulnerability audit both passed locally (zero vulnerabilities).
Biome's existing configuration deprecation notice does not justify a rule migration
or weakening lint policy in this package qualification.

## Evidence and remaining gates

On Node 24.22.3, the unchanged four focused suites (`media-object-storage`,
`msal-package-contract`, `oidc-msal-nonce-roundtrip`, `platform-passkey-verifier`)
passed all 34 tests with the candidate packages. The corrected exact-version gate
and its negative test also passed. These are isolated local SDK/protocol results,
not live provider, database, browser or production acceptance.

Full repository quality, native Node 22 CI, PostgreSQL, all four browser/storage
rows, independent review and separate Main qualification remain required. Preserve
the original failed run. Rollback must restore a coherent reviewed manifest,
lockfile and exact allowlist together; no floating versions or blanket overrides.
