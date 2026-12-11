# Changelog

No release has been tagged yet. Changes are listed by date; pin a commit SHA until the first release.

## Unreleased

### 2026-12-10

- First public version: `bin/ace-plugin-test` around the WordPress Core plugin compatibility runner, pinned to
  wordpress-develop `4075bb92906a`, with package checks, PHP lint, Plugin Check 2.2.0, the plugin's own tests,
  install, upgrade and uninstall lifecycle, Multisite, configured contracts and an axe-core scan.
- Reusable workflow `plugin-qa.yml` and a Self-test workflow (the runner's own fixtures plus a sample plugin).
- Core runner pin moved to wordpress-develop 69877b835 (r65995, which closed #65920); the harness now passes --plugin-dir, the option that commit added, and keeps --fixtures for the self-test.
- Flat ZIPs are wrapped as a wp-admin upload would name them; an upgrade whose previous release installs into
  a different folder fails.
- Private GitHub releases can be the upgrade source, read with `GITHUB_TOKEN`, `GH_TOKEN` or `gh auth token`.
- The reusable workflow stops unless the `zip` input matches exactly one file.
- CI installs WP-CLI 3.0.1 from its GitHub release, checked against a pinned SHA-512 and verified with `wp --info`, instead of relying on setup-php (whose failed wp-cli download did not fail the step).
- `--only plugin-check` for quick fix-and-recheck loops; the full Plugin Check output is saved as `plugin-check.txt`.
- A plugin folder that is not a WordPress.org-style slug (such as `MyPlugin`) is handed to the Core runner under its lower-case name, and the report says so.
