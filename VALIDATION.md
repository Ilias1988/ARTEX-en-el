# Validation record

Prepared on 2026-12-25. This records targeted checks, not a malware-free guarantee, exhaustive security audit, or model/pentesting benchmark.

## Source and build checks

- The fork descends from `e6ec56999175509551a1e43a3ee3b053d0941bd9` (Hinln/ARTEX). Original history is retained.
- `LICENSE` and archival `README.zh-CN.md` have the same Git blob hashes as the original LICENSE and README: `be3f7b28e564e7dd05eaf59d64adba1a4065ac0e` and `3bddb9c84b05a523c301c1dec57aa119fbadb11e` respectively.
- Both static UI builds completed: 31 routes per language, TypeScript checks passed. Each catalog has 2,479 entries with matching keys and interpolation placeholders. No untranslated Chinese source messages were reported by the localization build. This does not cover dynamic backend/model output or mock fixtures.
- Localization transformer tests passed (3 tests: interpolation/escaping, stable identifiers and missing-translation rejection).
- An embedded Windows executable built successfully with Go 1.26.3. The host validation build used `-buildvcs=false` because the restricted build process could not query Git; Docker uses the normal build command.
- The multi-stage Linux Docker image built successfully from source, including both UI languages, the embedded Go executable and pinned Playwright packages. It started against a separate PostgreSQL database and passed the HTTP checks below. Its published validation port was bound to `127.0.0.1` only.
- Compose configuration rejects the empty example database password and accepts a supplied test password. No default shared password is provided.

## Application checks

Temporary native and Docker application instances, each with a separate PostgreSQL 16 database, were used with disposable credentials and no configured LLM/API key. The HTTP checks below passed against both instances.

- English and Greek HTML and JavaScript assets served successfully.
- The hydrated browser login page displayed both languages and switched back while keeping the route.
- The HTTP API rejected missing/incorrect setup secrets and unauthenticated settings access.
- A valid setup secret initialized the account once; repeat initialization was rejected.
- Correct-password API login succeeded; incorrect-password login was rejected.
- Authenticated settings access succeeded. Binary update/rollback requests were denied, and the update check reported no available binary update.

Browser verification covered the login page and language selector. It was not an exhaustive walkthrough of authenticated screens, every translation, or every tool. API login and protected routes were tested separately.

## Baseline comparison and known failing test

The original snapshot and the modified fork were tested in the same Linux environment (Go 1.26.3, Python 3, PostgreSQL 16), using separate fresh databases and sequential package execution:

```bash
ARTEX_PG_DSN='postgres://USER:PASSWORD@HOST:5432/ISOLATED_TEST_DATABASE?sslmode=disable' \
  go test -json -p 1 ./server ./cmd/artex ./agent
```

Use only a disposable test database: integration tests write data. Do not point them at your deployment database.

| Result | Original snapshot | Fork |
| --- | ---: | ---: |
| Passed test/subtest events | 334 | 338 |
| Failed test events | 1 | 1 |
| Skipped test events | 1 | 1 |

`server` and `cmd/artex` passed in both versions. Both versions failed the same `agent` test, `TestGraphOverviewExpandsAssociatedCompanyScope`, at `agent/blackboard_inheritance_test.go:87`, with **`task scope missing: <nil>`**. The mismatch between the company-scope overview and that test remains unresolved; it is not presented as a verified scope-enforcement boundary. This fork does not claim that its full upstream suite is green.

The skipped test, `TestLiveContextReview`, requires an external private model configuration (`ARTEX_REVIEW_LIVE_CONFIG`); no paid/live model test was performed.

CI gates the tests with this single known failure explicitly excluded, and runs that failure separately as a named non-blocking check. Packages run with `-p 1` because they share a database. Earlier concurrent/shared-database and native Windows attempts were not clean: they encountered test-state interference, missing database configuration/Python, or platform-specific path expectations. The Linux baseline comparison above is the relevant controlled result.

## Remaining limits

- No real target scan or end-to-end HTB task has been run for this fork.
- No claim is made about LLM quality, API spending, minimum RAM or all third-party dependencies being safe.
- Tools retain application-level filesystem/environment/network authority. A dedicated disposable VM remains appropriate.
- Original licensing/additional-notice ambiguity is documented in [UPSTREAM.md](UPSTREAM.md); these checks do not resolve it.
