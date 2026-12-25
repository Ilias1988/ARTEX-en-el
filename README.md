# ARTEX EN / EL

[Ελληνικά](README.el.md) · [Upstream archive](README.zh-CN.md) · [License](LICENSE) · [Provenance and legal notices](UPSTREAM.md)

Unofficial English/Greek fork maintained by **Ilias Georgopoulos (Ilias1988)**, based on ARTEX by **Autumn-27**. Pinned to `e6ec56999175509551a1e43a3ee3b053d0941bd9` from Hinln/ARTEX, with separate security and localization commits. This is a modified version, not an official upstream release.

ARTEX coordinates LLM agents, tasks, findings, traffic evidence, tools, MCP servers and skills. This fork is prepared for local isolated lab validation. It does not include an LLM or API credit. You configure your own compatible provider in **System → LLM**.

## English interface

Login screen from this fork with English selected.

![ARTEX login screen in English](screenshots/login-en.png)

## What changed

- English and Greek UI, selected at the bottom right. Same account, database and task URLs in both languages.
- First administrator setup requires an out-of-band setup secret.
- Management and recording-proxy ports are published only on localhost by default.
- Application images are built from this source. Upstream binary self-update and rollback are disabled.
- Original license, author attribution and notices preserved. See [SECURITY-FORK.md](SECURITY-FORK.md) for precise protections and remaining limitations.

## Install with Docker (recommended)

Requirements: Git, Docker Engine with Compose v2, or Docker Desktop using Linux containers on Windows/macOS. Building requires Internet access, RAM and disk space for Go/Node dependencies, Chromium and testing tools. A GPU is not needed when using an LLM API; API costs are separate. No specific minimum RAM has been benchmarked for this fork.

```bash
git clone https://github.com/Ilias1988/ARTEX-en-el.git
cd ARTEX-en-el
cp .env.example .env
```

Edit `.env`: fill in `POSTGRES_PASSWORD=` with a unique, long password. Compose refuses to start while it is empty. A random hexadecimal password avoids URL-encoding issues in the database connection string. Optional: set `ARTEX_OUTPUT_LANGUAGE=el` for Greek agent prose (default `en`). API keys can be left blank and configured in the UI.

On Linux/macOS, generate a suitable password with `openssl rand -hex 24`. On Windows PowerShell, copy the file with `Copy-Item .env.example .env`, edit with `notepad .env`, and generate a password with `[guid]::NewGuid().ToString('N') + [guid]::NewGuid().ToString('N')`. Do not commit `.env`.

```bash
docker compose up --build -d
docker compose logs --tail=80 artex
docker compose exec artex cat /app/auth/.artex-setup-token
```

Open **http://localhost:8787**. Enter the setup secret printed by the last command and choose an account password. The username is **ARTEX**. Keep the setup secret private. The application log shows its file location, not its value. Initialization cannot replace an existing password.

After login, select **English / Ελληνικά** at the bottom right. Configure an LLM provider and test its connection before starting any lab task. Selecting UI language does not automatically change generated answers: use `ARTEX_OUTPUT_LANGUAGE=en` or `el` and recreate the application container, or explicitly request a response language. Existing saved prompts and historical content are preserved.

### Remote server access

Keep the default loopback bindings. From your computer:

```bash
ssh -N -L 8787:127.0.0.1:8787 user@server
```

Then browse to http://localhost:8787. Port 8788 is the optional traffic-recording proxy. Do not expose the management interface directly to the Internet. Use a disposable lab VM; custom tools execute with application privileges and can access its environment and network.

### Stop, inspect and update

```bash
docker compose logs -f artex
docker compose stop
# Restart the same deployment:
docker compose up -d
```

Before an upgrade, stop ARTEX, back up PostgreSQL and copy `data/`, `skills/`, `.env` and the `authdata` volume. To avoid PowerShell binary-redirection issues, create the database backup inside the PostgreSQL container first:

```bash
docker compose stop artex
docker compose exec postgres pg_dump -U artex -d artex -Fc -f /tmp/artex-backup.dump
docker compose cp postgres:/tmp/artex-backup.dump ./artex-backup.dump
# Save a consistent copy of JWT/setup secrets too:
docker compose run --rm --no-deps --entrypoint tar -v "$PWD:/backup" artex -czf /backup/artex-auth-backup.tar.gz -C /app/auth .
```

Use your configured database/user names if different. Keep backups private. On PowerShell use `${PWD}` in place of `$PWD` if needed. The last command requires the local application image to have been built. `docker compose down` preserves named volumes; **`docker compose down -v` deletes the database and authentication volumes**.

Review incoming source changes before updating:

```bash
git fetch origin
git log --oneline HEAD..origin/main
git diff HEAD..origin/main
# After reviewing and backing up:
git pull --ff-only
docker compose up --build -d
```

No application update is downloaded automatically. `update.sh` only rebuilds the currently checked-out source. Database migrations may not be backward-compatible; a binary rollback is not a database restore.

## Build natively (Linux)

Requirements: Go **1.26.3+**, Node.js **22+**, npm, PostgreSQL **16**, and Python 3 for script tools. Install any lab tools you intend to use separately. Docker includes a broader toolset; native Windows tool support is not equivalent to Linux.

```bash
cd web
npm ci --ignore-scripts --no-audit --no-fund
npm run test:i18n
npm run build:static
cd ..
mkdir -p server/webui/dist
cp -R web/out/. server/webui/dist/
go build -tags embedui -trimpath -ldflags='-X main.version=0.3.15-ilias' -o artex ./cmd/artex
export ARTEX_PG_DSN='postgres://artex:YOUR_PASSWORD@127.0.0.1:5432/artex?sslmode=disable'
export ARTEX_AUTH_DIR="$PWD/auth"
export ARTEX_OUTPUT_LANGUAGE=en
./artex -addr 127.0.0.1:8787 -proxy 127.0.0.1:8788
```

Create that database and user in your PostgreSQL deployment first. Use TLS for non-local database connections. Read `auth/.artex-setup-token` in another terminal for setup. Do not reuse the example password. For Windows, build with `-o artex.exe`, use PowerShell environment syntax and run `./artex.exe`; Docker/Linux is the recommended environment.

The Go server serves both language exports. A plain file server over `web/out` does not implement language-cookie routing. Developer details are in [web/locales/README.md](web/locales/README.md).

## Validation and limitations

See [VALIDATION.md](VALIDATION.md) for the actual checks performed and their limits. Localization covers static UI messages; tool output, backend logs, stored prompts and existing user data can retain their original language. Translation does not improve the underlying model's security-testing accuracy. No real target or paid LLM call is required for the build tests.

## License, attribution and responsible distribution

The original [AGPL-3.0 LICENSE](LICENSE) is unchanged. Fork modifications are provided under those same terms. Original authors retain their rights; this fork does not claim their work as its own or imply endorsement.

**Upstream notices are inconsistent:** the AGPL grants modification/distribution rights, while the original README/login notice adds local-learning-only restrictions and prohibitions on actual online testing. These notices are retained, not silently removed. Read [UPSTREAM.md](UPSTREAM.md) and obtain qualified advice/author clarification before relying on disputed permissions, particularly for professional or hosted use. A disclaimer is not a guarantee of legal immunity.

Retain license and attribution notices, mark modifications and dates, provide corresponding source when distributing binaries as required by the license, and provide modified source to remote users where AGPL section 13 applies. The application includes a **Source code** link to this repository; downstream operators must update it to the exact source they run. Dependencies keep their respective licenses. The English/Greek translations do not replace the original LICENSE.

