---
name: prose-rules
description: Use when writing or reviewing prose of the NetLicensing JavaScript client - README, JSDoc comments, commit messages, PR descriptions and GitHub release notes.
---

# Prose rules: NetLicensing JavaScript client

These add to the general writing standard (for example the humanizer skill); they win where they differ.

- Clear, plain and short: no fluff, no marketing, no emoji. Say what the code does and what the reader does next.
- Every claim matches the code and the live API. A comment that names an error id, a default, a role or a status
  must have been checked against a response or the spec. Never describe a feature the code does not have: the
  client does not verify signatures and has no offline validation.
- JSDoc: one sentence for the summary; name the real return type (`Promise<AxiosResponse>` for a delete, not
  "boolean") and the error (`NlicError` with the id of the server, such as `NotFoundException` with HTTP 400).
  Document filters by their keys (`page`, `items`, `sortorder`, `sortdirection` and the entity's own).
- README: one example per task. Run every code block before publishing. Link only wiki pages that answer 200.
- Release notes go into the GitHub release of the version, not a CHANGELOG file and not the README. Sections:
  "New", "Fixed", "Behaviour change". Under "Behaviour change", say what callers must do.
- Commit subjects: imperative, under about 70 characters, no ticket prefix. The body says what changes for a
  caller and why.
