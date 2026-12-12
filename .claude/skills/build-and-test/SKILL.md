---
name: build-and-test
description: Use when building or testing the NetLicensing JavaScript client (NetLicensingClient-javascript) - toolchain, commands and what needs permission.
---

# Build and test: NetLicensing JavaScript client

## Toolchain

Node 22, 24 or 26 (CI runs all three) and npm. `npm ci` installs everything; axios is a peer dependency that the
dev dependencies provide.

## Commands

Run from the repository root, as CI does (`.github/workflows/netlicensing-js-ci.yml`):

    npm run lint:typecheck       # eslint and tsc --noEmit
    npm test                     # vitest
    npm run test:coverage        # same, fails below 90% of the lines
    npm run build                # tsup: dist/index.js (CJS), index.mjs (ESM), index.global.js (IIFE)

- `dist/` is not committed; it is built by CI and by the release. After a build, the package must load by name:
  `node -e "require('netlicensing-client')"` and `node --input-type=module -e "await import('netlicensing-client')"`.
- The version in the User-Agent comes from `package.json`, injected as `__NLIC_VERSION__` by `tsup.config.ts` and
  `vitest.config.mjs`. Only the version goes into the bundle.
- The tests need no network: services are tested with `vi.mock('@/services/Service')`, and the request layer with a
  mock axios instance (`test/utils/createMockAxiosInstance.ts`).
- Tests that assert a read-modify-update round trip belong in `test/specs/services/ReviewFixes.spec.ts` or the
  spec of the entity.

## Ask first

- The demo (`npm run demo`, after `npm run build`) creates and deletes products, licensees, tokens and more on the
  shared public demo account; CI runs it too. Say so before running it; see the data-checks skill. It exits
  non-zero if a cleanup fails.
- The release workflow (`netlicensing-js-release.yml`) publishes to npm and pushes a tag.
