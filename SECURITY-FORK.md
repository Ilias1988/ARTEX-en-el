# Security changes in the Ilias1988 fork

Changed 2026-12-25 from upstream snapshot `e6ec56999175509551a1e43a3ee3b053d0941bd9`.

* First administrator setup requires a 256-bit secret stored in `.artex-setup-token` beside the JWT key. The startup log prints its location, never its value. `ARTEX_AUTH_DIR` selects the directory. Docker keeps it in the separate `authdata` volume. The existing atomic database guard prevents subsequent initialization. The secret alone cannot reset an existing password.
* Native and development listeners default to loopback. Compose publishes the management interface and recording proxy on `127.0.0.1`. Use an SSH tunnel for remote access.
* The example database password is empty. Compose refuses to start until an operator supplies a password, avoiding deployment with a shared example credential.
* Binary update, rollback and staged-binary startup replacement are disabled. Rebuild reviewed source to update this fork. Existing upstream update implementation is retained for provenance but its HTTP handlers are disconnected.
* Compose builds this checkout; it does not pull `autumn27/artex:latest`. The Dockerfile builds the frontend and backend from source, uses locked frontend dependencies, pins Playwright package versions and removes remote shell installers. Installation does not install Docker or change user groups.
* The inherited publishing workflow is replaced with read-only verification. It cannot publish to the original author's image namespace.

These are targeted hardening changes, not a safety certification or a complete dependency audit. ARTEX deliberately executes commands and custom tools with the application's privileges; those tools can access its environment and network. Docker is not a sufficient boundary against a privileged or malicious workload. Use a dedicated disposable lab VM, do not mount personal files or the Docker socket, and do not expose the management port directly to the Internet. Base images and operating-system package repositories remain external dependencies.

Keep the original `LICENSE` and attribution when redistributing. See `UPSTREAM.md` for provenance and the original additional notices.
