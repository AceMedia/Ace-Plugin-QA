<!-- ACE_SUITE_BRAND:START -->
<p align="center">
  <a href="https://acemedia.ninja/"><img src="docs/branding/ace-suite-header.svg" alt="Ace Media WordPress plugins, by Shane Rounce" width="960"></a>
</p>

<p align="center">
  <a href="https://acemedia.ninja/">Ace Media</a> · <a href="https://kit.acemedia.ninja/#ace-plugin-qa">Ace Kit</a>
</p>
<!-- ACE_SUITE_BRAND:END -->

# Ace Plugin QA

**Test the exact WordPress plugin release ZIP before you ship it.**

I maintain a suite of WordPress plugins, and the bugs that hurt most were rarely in the source. They were in
the package: a file left out of the ZIP, a header that disagreed with the readme, an upgrade that landed in a
new folder, a fatal that only appeared once the plugin was installed on a clean site. Ace Plugin QA is the
one command I now run on a release ZIP before it goes to users or to WordPress.org review. It is free, GPL
licensed, and works for any plugin. *Shane Rounce*

> **Status:** early, and in use on the Ace plugins. There is no tagged release yet, so pin a commit (see
> [CI](#ci)). Interfaces may still change; the [changelog](CHANGELOG.md) records each change.

This is a developer tool. It runs on your machine or in CI; it is not a plugin you install on a site.

## Who it is for

Plugin authors, with or without their own tests, who want an honest answer to one question: will this ZIP
install, activate, upgrade and pass Plugin Check on a clean WordPress, today and on the next release? It
complements your test suite rather than replacing it. Your tests prove the code; this proves the package.

## How it works

```mermaid
flowchart LR
  A[Build the ZIP] --> B[Package checks<br>and PHP lint]
  B --> C[Disposable WordPress<br>stable and nightly]
  C --> D[Lifecycle and<br>configured checks]
  D --> E[Readable report<br>Markdown and JSON]
```

Each WordPress gets its own private database, install and PHP built-in server in a temporary folder, removed
when the run ends. Only synthetic content is created.

| Check | Runs | Needs |
|---|---|---|
| Your package checks (manifest, prefix, version agreement) | on the ZIP | commands in `package_checks` |
| PHP lint, from `Requires PHP` up to 8.5 | on the ZIP | each `phpX.Y` binary; a missing one is a skip |
| Your own tests | on the source | `source_tests` |
| [WordPress Core plugin compatibility runner](https://make.wordpress.org/core/2026/12/03/testing-popular-plugins-against-new-versions-of-wordpress/), pinned | stable and nightly | nothing |
| Fresh install, activate, front end and login page, PHP errors from your plugin | stable and nightly | nothing |
| Deactivate, reactivate, uninstall | stable and nightly | nothing; `deactivation` and `uninstall` add assertions |
| Settings, cron, REST and WP-CLI contracts | stable and nightly | `activation` |
| `wp eval-file` functional tests against the installed ZIP | stable and nightly | `functional` |
| Upgrade from your previous release | stable and nightly | `upgrade_from` |
| Multisite, two sites | stable and nightly | nothing; `"multisite": false` to skip |
| Accessibility: axe-core WCAG 2.1 AA, only violations your plugin adds | stable and nightly | Node, Playwright and `a11y` paths |
| [Plugin Check](https://wordpress.org/plugins/plugin-check/), pinned version; errors fail | stable | nothing |

What it does not claim: lint across PHP versions proves the code parses on each version, not that it works on
each one. The WordPress checks run on a single PHP (8.4 by default; `--php` to change it). Upgrade,
accessibility and plugin-specific checks run only when configured and when their dependencies are present;
otherwise they are reported as skips.

## Quick start

Prerequisites: Python 3, PHP with `mysqli` and SimpleXML, WP-CLI and `curl`, and MariaDB server binaries (or
`--db-host host:port --db-pass ...` for a server you already run). Node with Playwright is optional, for the
accessibility scan: set `ACE_QA_PLAYWRIGHT` to its `package.json`.

```bash
git clone https://github.com/AceMedia/Ace-Plugin-QA.git ~/ace-plugin-qa
cd my-plugin
npm run plugin-zip                                                    # or however you build your release ZIP
~/ace-plugin-qa/bin/ace-plugin-test --zip my-plugin.zip --profile dev  # quick, while coding
~/ace-plugin-qa/bin/ace-plugin-test --zip my-plugin.zip                # full suite, before release
~/ace-plugin-qa/bin/ace-plugin-test --zip my-plugin.zip --wp 7.3-RC1  # a specific WordPress
~/ace-plugin-qa/bin/ace-plugin-test --self-test                        # the pinned runner still catches broken plugins
```

`--profile dev` runs package checks, lint on one PHP, your tests and the install, activate and deactivate cycle
on stable WordPress. The default `release` profile runs everything in the table on stable and nightly.
`--keep` leaves the environments in place for debugging. Downloads are cached in `~/.cache/ace-plugin-qa`.

Single-folder ZIPs and flat ZIPs (the `wp-scripts plugin-zip` default) are both supported.

## Configuration

Add `.ace-plugin-qa.json` to the plugin root. Every key is optional: `{}` already gets lint, the lifecycle,
Multisite, the Core runner and Plugin Check. A harmless sample, from
[`tests/fixture-plugin`](tests/fixture-plugin):

```json
{
  "activation": { "options": ["ace_qa_fixture_version"], "rest": ["/ace-qa-fixture/v1"] },
  "a11y": ["/"],
  "multisite": true
}
```

[docs/CONFIG.md](docs/CONFIG.md) lists every key, with a fuller real example.

## Reading the report

Each run writes `report.md` and `report.json` (beside the ZIP in `qa/<slug>-<version>/`, or in `--out`), and
the GitHub step summary in CI.

| Outcome | Meaning |
|---|---|
| PASS | The check ran and found nothing wrong. |
| FAIL | The check ran and found a problem in the plugin or its package. |
| SKIP | The check did not run (not configured, or a dependency is missing). Never counted as a pass. |
| INFRA | The environment broke (a download, the database, a timeout). Rerun; it says nothing about the plugin. |

Failures are labelled `regression` (fails on stable: fix before release) or `nightly-only` (passes on stable,
fails on nightly: WordPress changed, or the plugin needs a forward fix). Exit status is 0 when clean, 1 for a
regression (or a nightly-only failure with `--strict-nightly`), and 2 for infrastructure failures only.

Extract from a real run on Ace Crawl Enhancer 1.0.116, local paths removed:

```text
# Ace Crawl Enhancer 1.0.116: release profile

| Package      | ace-crawl-enhancer-1.0.116.zip |
| ZIP sha256   | 7c8f2e47dd52f8f64828dd9fcf3631fad4ad359a98d1f4d522077a4f08cde102 |
| WordPress    | latest = 7.2, nightly = 7.3-alpha-65983 |
| PHP (rig)    | 8.4.25 |
| Core runner  | wordpress-develop 4075bb92906a (tools/plugin-compatibility) |
| Plugin Check | 2.2.0 |

**32 passed, 0 failed, 3 skipped, 0 infrastructure.** Skips are not passes.

| php lint 7.4              | zip               | SKIP | php7.4 is not installed here; CI covers it |
| upgrade from previous     | latest 7.2        | PASS | 1.0.114 -> 1.0.116 (AceMedia/Ace-Crawl-Enhancer v1.0.114) |
| multisite                 | nightly 7.3-alpha | PASS | per-site activation on 2 sites |
| core compatibility runner | nightly           | PASS | No plugins fataled against WordPress nightly. |
| Plugin Check              | latest 7.2        | PASS | 0 errors, 645 warning(s) (Plugin Check 2.2.0) |
```

## CI

[`.github/workflows/plugin-qa.yml`](.github/workflows/plugin-qa.yml) is a reusable workflow. Pin it to a
commit SHA rather than `@main`, and pass the same SHA as `qa-ref`, so the workflow and the harness it runs are
the same revision:

```yaml
name: WordPress compatibility
on:
  schedule: [{ cron: '17 5 * * 1' }]   # weekly, to catch changes in WordPress nightly
  workflow_dispatch:
permissions:
  contents: read
jobs:
  qa:
    uses: AceMedia/Ace-Plugin-QA/.github/workflows/plugin-qa.yml@<commit sha>
    with:
      build: npm ci && npm run plugin-zip
      zip: my-plugin.zip               # must match exactly one file, or the job stops
      qa-ref: <commit sha>
```

Inputs: `build`, `zip`, `source` (folder holding the config, default `.`), `profile`, `wp`, `php`, `qa-ref`
and `strict-nightly`. The job needs only `contents: read`. It installs and runs the plugin it builds, so use it
on your own trusted code, never on untrusted pull requests with secrets in reach. Keep your existing fast
checks as the required status check; this is the slower, scheduled and pre-release layer.

## Upstream

The Core runner is `tools/plugin-compatibility/test-plugins.sh` in
[wordpress-develop](https://github.com/WordPress/wordpress-develop/tree/trunk/tools/plugin-compatibility),
announced on [Make WordPress Core](https://make.wordpress.org/core/2026/12/03/testing-popular-plugins-against-new-versions-of-wordpress/).
This project runs it with `--no-docker --fixtures`, so an unpublished ZIP is tested like a directory plugin.
The revision is pinned in [`lib/upstream.env`](lib/upstream.env). To move the pin, read the upstream diff,
update `UPSTREAM_REV` and run `--self-test`. Every option the harness passes is checked against the pinned
script's `--help` on each run, so a renamed option fails as infrastructure rather than passing silently.

## More

- [Ace Kit](https://kit.acemedia.ninja/#ace-plugin-qa), the Ace plugin suite
- [Ace Crawl Enhancer](https://github.com/AceMedia/Ace-Crawl-Enhancer), the first plugin to use it
- [Contributing](CONTRIBUTING.md) · [Changelog](CHANGELOG.md) · [Licence](LICENSE): GPL-2.0-or-later
