# Ace Plugin QA

A quality assurance toolkit for WordPress plugin authors. Point one command at your plugin's release ZIP and
it tests that exact package the way users and reviewers will meet it: against current stable WordPress and
the latest nightly, each in a disposable environment, with official Plugin Check, and with one readable
report that tells you what to fix before you submit to WordPress.org or ship a release.

Free and GPL. It works for any plugin, not only ours; it is also the release gate for the
[Ace plugin suite](https://kit.acemedia.ninja/).

It runs the [WordPress Core plugin compatibility runner](https://make.wordpress.org/core/2026/12/03/testing-popular-plugins-against-new-versions-of-wordpress/)
(`tools/plugin-compatibility/test-plugins.sh` from `wordpress-develop`, pinned in `lib/upstream.env`) through
its `--fixtures` mechanism, so an unpublished ZIP is tested exactly like a directory plugin, and adds:

- package checks the plugin already has (manifest, prefix, version agreement)
- PHP lint across the supported PHP versions
- the plugin's own standalone and JavaScript tests, and `wp eval-file` functional tests against the ZIP
- fresh install, activate, deactivate, reactivate, uninstall and upgrade from the previous release
- Multisite (two sites)
- settings, cron, REST and WP-CLI contracts declared by the plugin
- an axe-core WCAG 2.1 AA scan that reports only violations the plugin adds
- Plugin Check (pinned version) on stable

## Use

From the plugin's source checkout, after building its ZIP:

```bash
/path/to/ace-plugin-qa/bin/ace-plugin-test --zip dist/my-plugin-1.2.3.zip --profile dev   # quick, while coding
/path/to/ace-plugin-qa/bin/ace-plugin-test --zip dist/my-plugin-1.2.3.zip                 # full, on the release ZIP
/path/to/ace-plugin-qa/bin/ace-plugin-test --zip dist/my-plugin-1.2.3.zip --wp 7.3-RC1   # a specific release
/path/to/ace-plugin-qa/bin/ace-plugin-test --self-test                                   # the runner's own broken fixtures still fail
```

Needs Python 3, PHP with `mysqli` and SimpleXML (`--php php8.4`; default `php8.4` when present), WP-CLI,
`curl`, and MariaDB server binaries, or `--db-host host:port --db-pass ...` for an existing server (CI).
Node and Playwright are optional (set `ACE_QA_PLAYWRIGHT` to a `playwright/package.json`, or `ACE_QA_PLAYWRIGHT_SEARCH` to a glob for one); without them the
accessibility check is a skip. Downloads (WordPress, Plugin Check, axe-core, the runner) are cached in
`~/.cache/ace-plugin-qa`.

Output: `report.md` and `report.json` beside the ZIP in `qa/<slug>-<version>/`, also written to the GitHub
step summary in CI. Outcomes are PASS, FAIL, SKIP and INFRA; failures are labelled `regression`,
`nightly-only` (passes on stable) or `infrastructure`. Exit 0 clean, 1 regression (or a nightly-only
failure with `--strict-nightly`), 2 infrastructure only.

## Why it helps you through review

- Plugin Check runs on the ZIP you will upload, so packaging mistakes (stray dev files, headers, prefixes)
  show up before a reviewer sees them.
- Activation, uninstall and upgrade run on a clean site, which is where reviewers and the core runner look.
- Nightly WordPress is tested separately, so a breaking core change is visible weeks before release, and
  is never confused with a bug of yours or a flaky environment.

## Adopting it in a plugin

1. Add `.ace-plugin-qa.json` at the plugin root ([docs/CONFIG.md](docs/CONFIG.md)). An empty `{}` already
   gets lint, lifecycle, Multisite, the core runner and Plugin Check.
2. Make sure the plugin has one command that builds its ZIP (`npm run plugin-zip`, or a script).
3. Add a caller workflow:

```yaml
name: WordPress compatibility
on:
  schedule: [{ cron: '17 5 * * 1' }]
  workflow_dispatch:
jobs:
  qa:
    uses: AceMedia/Ace-Plugin-QA/.github/workflows/plugin-qa.yml@main
    with:
      build: npm ci && npm run build && npm run plugin-zip
      zip: '*.zip'
```

Keep the plugin's own fast CI (lint, unit tests) as its required check. This workflow is the slow,
scheduled and pre-release layer.

## Bumping the pinned runner

Read the diff of `tools/plugin-compatibility` between the old and new revision, update `UPSTREAM_REV`, and
run `bin/ace-plugin-test --self-test`. Every option listed in `UPSTREAM_OPTIONS` is checked against the
pinned script's `--help` on every run, so a renamed option shows up as an infrastructure failure, not a pass.
