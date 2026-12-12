---
name: review-checklist
description: Use when reviewing a change to the NetLicensing JavaScript client (NetLicensingClient-javascript) - lists its risk areas, compatibility promises and recurring defects to check in every review.
---

# Review checklist: NetLicensing JavaScript client

The source of truth for the API is the OpenAPI spec:
https://netlicensing.io/NetLicensing-API/v2.x/netlicensing.yaml. Check names, paths, enum values, roles and error
ids against it, not against memory or another client.

## Security model

- `Context` security mode decides the credentials: `BASIC_AUTH`, `APIKEY` (user `apiKey`) or `ANONYMOUS`.
- Signatures: NetLicensing signs only XML validation responses. This client asks for JSON and does not verify
  signatures; `setPublicKey` is deprecated and does nothing. Adding verification is a security decision.
- Never commit private keys or real API keys. The release workflow takes its inputs through `env:`, runs only on
  master, and publishes with trusted publishing (no npm token).

## Compatibility promises

- ESM (`dist/index.mjs`), CJS (`dist/index.js`) and a browser bundle (`dist/index.global.js`). A change to
  `package.json` `main`, `module` or `exports` must be checked by loading the built package by name.
- Entities are proxies with `get`, `set` and `serialize`; list services return `Page`.
- Any change a caller can observe goes into the GitHub release notes under "Behaviour change".

## API contracts that are easy to get wrong

- Every API value is text. Only the properties named in a converter's cast map are converted; custom properties stay
  strings, so a get-modify-update round trip returns what the server stored. `valid` of a validation is `'true'`.
- Numbers go into the URL path through `segment()` (`utils/path.ts`): never interpolate a caller's value unencoded.
  The request layer does not encode the URL again.
- `serialize` leaves out `null` and `undefined` (the server keeps the value); `''` clears a value. Read-only
  properties are not sent back (`inUse`, and a license's `price`, `currency`, `productModuleNumber`).
- Filters: a key or value with `;` (or a key with `=`) is rejected.
- A missing entity is HTTP 400 with `NotFoundException`, not 404.
- Bundles and notifications have no `forceCascade`; transactions cannot be deleted.
- `TransactionService.sendOrderConfirmation` sends a real e-mail: never call it in tests or the demo.

## Release

- The version is in `package.json`; the release workflow sets it, builds, publishes, then commits, tags and pushes.
  `dist/` is not committed.

## Recurring defects

- A getter or converter that quietly converts text (`'007'` to `7`) corrupts data on the next update.
- The demo must delete everything it creates, in a `finally`, including tokens, and exit non-zero on failure.
